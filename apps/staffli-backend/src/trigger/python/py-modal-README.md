# PDF API

Implemented as a FastAPI endpoint hosted in Modal.

Some assets have been uploaded to a Modal Volume, since they'll be reused for every cover. This was done using the Modal CLI, guide found [here](https://modal.com/docs/guide/volumes).

## Getting started

Install required python librarires:

```sh
python -m venv .venv
pip install -r requirements.txt
```

Use the Modal CLI tool to interact with volumes, deploy etc.

Deploy by running `modal deploy pdf-api.py`.

Test the endpoint with this cURL request:

```sh
curl -X POST https://lurifaxel--pdf-api-cover-pdf.modal.run Ö
  -F "front_cover_image=@./front_cover.png" Ö
  -F "back_cover_image=@./back_cover.png" Ö
  -F "recipient_name=Alice" Ö
  -O -J
```

> Note that you'll need suitable images on your local machine when sending the request the endpoint!