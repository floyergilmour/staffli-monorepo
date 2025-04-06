# Staffli PDF API

An API for PDF generation and conversion, implemented as a FastAPI endpoint and hosted on Modal.

Some assets have been uploaded to a Modal Volume, since they'll be reused for every cover. This was done using the Modal CLI, guide found [here](https://modal.com/docs/guide/volumes).

## Getting started

Install required python librarires:

```sh
python3 -m venv .venv
pip install -r requirements.txt
```

Activate Python environment:

```sh
source .venv/bin/activate
```

Configure Modal:

```sh
modal setup
```

> Connect to the staffli workspace

Run the PDF generation and conversion logic locally by executing:

```sh
python src/pdf_service.py
```

Use the Modal CLI tool to interact with volumes, deploy etc.

Deploy by running `modal deploy src/pdf_api.py`.

Test the endpoint with this cURL request:

```sh
curl -X POST https://staffli--pdf-api-cover-pdf.modal.run \
  -F "front_cover_image=@./assets/front_cover.png" \
  -F "back_cover_image=@./assets/back_cover.png" \
  -F "recipient_name=Alice" \
  -O -J
```

> Note that you'll need suitable images on your local machine when sending the request the endpoint!