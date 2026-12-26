---
title: Why My Python Metrics Died After Gunicorn Forked
description: I had metrics working locally and completely disappearing in production. That turned out to be a process-model problem, not a Prometheus problem.
date: 2026-07-20
updated: 2026-12-25
tags: [Python, OpenTelemetry, Gunicorn, Observability]
---

<p class="note"><strong>Correction, 25 December 2026.</strong> The hook first published here replaced the provider inside each worker. OpenTelemetry only lets a process set its provider once, so that version exported nothing. The fix below is corrected and tested.</p>

I had a working metrics pipeline. Locally, it was perfect. In production, after the first request, everything went silent.

No errors. No timeouts. Just an empty dashboard where there used to be data.

That's when I learned the hardest lesson about Python process models and OpenTelemetry: **what works in a single process will quietly break in a forked one.**

## What I expected

I expected my OpenTelemetry metrics to keep working after deploying to Gunicorn. The SDK was configured. The OTLP exporter was pointed at the collector. Locally, I could see counters, histograms, everything.

In production with 4 Gunicorn workers, I expected the same thing — just more of it.

## What actually happened

After deploying, the first request would produce metrics. Then nothing. The dashboard went flat. No errors in the logs. No exporter failures. The metrics just stopped.

The OpenTelemetry SDK was initialized in the Gunicorn master process. When Gunicorn forked worker processes, each child inherited the parent's `MeterProvider`, exporter, and connection — but those belonged to the parent's context. The child couldn't safely use them.

## The fork problem

Gunicorn uses a pre-fork model. With `preload_app` enabled, the app loads in the master before the workers exist:

```
1. Master process starts
2. OTel SDK initializes → creates Meter, exports configured
3. Master forks worker processes
4. Workers inherit the parent's Meter object
5. Workers try to export metrics... but the connection belongs to the parent
6. Metrics go silent, or worse, get sent with wrong process context
```

After `fork()`, the child inherits file descriptors, socket connections, and memory state — but the OpenTelemetry SDK's meter and exporter are tied to the parent's connection. The child can't safely use them.

## How I debugged it

I started by adding logging to the exporter. Nothing showed up — no export calls, no errors. That told me the issue wasn't the collector or the network. It was the SDK itself.

Then I checked the process IDs. The exporter was running in the master process's PID, not the worker's. That's when I understood: after forking, the child had a reference to the parent's exporter, but the parent's background thread (the one that periodically collects and exports metrics) didn't exist in the child.

The child had the object. It didn't have the thread.

## The fix: create the provider after the fork

Create the MeterProvider only inside each worker, using Gunicorn's `post_fork` hook. Do not set one while the master loads the app:

```python
# gunicorn.conf.py
def post_fork(server, worker):
    """Give each worker its own provider, exporter and export thread."""
    import uuid

    from opentelemetry import metrics
    from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
    from opentelemetry.sdk.metrics import MeterProvider
    from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
    from opentelemetry.sdk.resources import Resource

    resource = Resource.create({
        "service.name": "api",
        "service.instance.id": str(uuid.uuid4()),
    })
    reader = PeriodicExportingMetricReader(
        OTLPMetricExporter(),
        export_interval_millis=30000,
    )
    metrics.set_meter_provider(
        MeterProvider(resource=resource, metric_readers=[reader])
    )
```

Counters created at import time still work. The API hands out a proxy until a provider exists, then connects it to the real one.

The unique `service.instance.id` matters too. Without it, workers can write to the same series and [inflate each other's counters](/blog/prometheus-counter-label-collisions/).

### Why replacing the provider fails

My first version called `shutdown()` on the inherited provider and then set a new one. The API accepts `set_meter_provider` once per process, and a forked worker inherits the fact that it was already called. The second call logs this warning and does nothing:

```text
Overriding of current MeterProvider is not allowed
```

The worker is left with a provider that has been shut down, so it exports nothing.

## What happens when a worker is replaced

If a worker crashes, Gunicorn forks a replacement from the master and runs `post_fork` again. The new worker gets its own provider and instance ID. It needs no PID checks.

In a test with two preloaded workers on Gunicorn 27.0.1 and OpenTelemetry Python 1.46.2, both workers exported their own counts. When one was killed, its replacement exported under a new instance ID.

That SDK version also restarts the metric export thread after a fork, so a provider created in the master kept exporting in the same test. Older versions may not, and creating the provider in the worker avoids relying on it.

## What I learned

A provider owns a background thread, and threads do not survive `fork()`. If you use a pre-fork server such as Gunicorn, uWSGI or mod_wsgi, decide which process creates it.

The fix isn't hard. But knowing you need it — that's the part that took me a day.
