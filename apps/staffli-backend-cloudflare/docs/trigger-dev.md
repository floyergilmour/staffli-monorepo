# How to trigger tasks using trigger.dev

We use tirgger.dev to schedule and trigger tasks. This document explains how to trigger tasks using trigger.dev.

## Prerequisites

Add your personal `TRIGGER_SECRET_KEY` key as specified in the [main readme.md](./../README.md) 

```dotenv
TRIGGER_SECRET_KEY=<YOUR TRIGGER SECRET KEY>
```

## Start the dev server

To start the dev server, run the following command:

```bash
 npx trigger.dev@latest dev
```

You can now go to the trigger.dev dashboard and see the tasks that are being triggered. The link should be in your
terminal

## Deploy to production

```bash
npx trigger.dev@latest deploy
```

Deploying to test environment is basically starting the dev server locally with the command above. We don't use stage
environment at the moment.
