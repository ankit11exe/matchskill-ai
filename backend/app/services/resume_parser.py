import fitz 
from docx import Document
import io

#For Pdf
def extract_text_from_pdf(file_bytes: bytes) -> str:
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = "\n".join(page.get_text() for page in doc)
    return text.strip()

#For Docx
def extract_text_from_docx(file_bytes: bytes) -> str:
    doc = Document(io.BytesIO(file_bytes))
    text = "\n".join(
        para.text for para in doc.paragraphs if para.text.strip()
    )
    return text.strip()

def extract_resume_text(filename: str, file_bytes: bytes) -> str:
    filename_lower = filename.lower()

    if filename_lower.endswith(".pdf"):
        return extract_text_from_pdf(file_bytes)
    elif filename_lower.endswith(".docx"):
        return extract_text_from_docx(file_bytes)
    else:
        raise ValueError("Unsupported file type! Please upload PDF or DOCX.")