import os
import re
from typing import Dict, Any, List

def _clean_font_name(font_name: str) -> str:
    if not font_name:
        return "Standard Font"
    # Remove PDF embedded font subset tag like "ABCDEF+Arial"
    cleaned = re.sub(r'^[A-Z]{6}\+', '', font_name)
    # Replace common suffixes
    cleaned = cleaned.replace('-Bold', ' Bold').replace('-Regular', '').replace('MT', '').replace('PS', '')
    return cleaned.strip() or font_name

def _format_color(val: Any) -> str:
    if val is None:
        return "#1E293B"
    if isinstance(val, (int, float)):
        # Grayscale 0.0 to 1.0 or 0 to 255
        c = int(val * 255) if val <= 1.0 else int(val)
        return f"rgb({c}, {c}, {c})"
    if isinstance(val, (list, tuple)):
        if len(val) == 3:
            # RGB
            r, g, b = [int(v * 255) if v <= 1.0 else int(v) for v in val]
            return f"rgb({r}, {g}, {b})"
        elif len(val) == 4:
            # CMYK to approx RGB
            c, m, y, k = val
            r = int(255 * (1 - c) * (1 - k))
            g = int(255 * (1 - m) * (1 - k))
            b = int(255 * (1 - y) * (1 - k))
            return f"rgb({r}, {g}, {b})"
    return str(val)

def extract_pdf_formatting(file_path: str) -> Dict[str, Any]:
    try:
        import pdfplumber
        fonts = set()
        colors = set()
        sizes = []
        text_content = []
        
        with pdfplumber.open(file_path) as pdf:
            num_pages = len(pdf.pages)
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text_content.append(extracted)
                if hasattr(page, 'chars'):
                    for char in page.chars:
                        if char.get("fontname"):
                            fonts.add(_clean_font_name(char["fontname"]))
                        if char.get("size"):
                            sizes.append(float(char["size"]))
                        if "non_stroking_color" in char and char["non_stroking_color"] is not None:
                            colors.add(_format_color(char["non_stroking_color"]))
                        
        avg_size = sum(sizes) / len(sizes) if sizes else 11.0
        max_size = max(sizes) if sizes else 16.0
        min_size = min(sizes) if sizes else 9.0
        
        font_list = list(fonts)[:6] if fonts else ["Inter", "Calibri"]
        color_list = list(colors)[:6] if colors else ["#0F172A", "#475569"]
        
        return {
            "text": "\n\n".join(text_content),
            "design_intelligence": {
                "font_families": font_list,
                "text_colors": color_list,
                "avg_font_size": round(avg_size, 1),
                "heading_font_size": round(max_size, 1),
                "body_font_size": round(min_size if min_size >= 8 else avg_size, 1),
                "page_count": num_pages,
                "document_type": "PDF / Vector Layout"
            }
        }
    except Exception as e:
        print(f"PDF extraction error: {e}")
        return {
            "text": "",
            "design_intelligence": {
                "font_families": ["Inter", "Calibri"],
                "text_colors": ["#0F172A", "#64748B"],
                "avg_font_size": 11.0,
                "heading_font_size": 16.0,
                "body_font_size": 10.5,
                "page_count": 1,
                "document_type": "PDF"
            }
        }

def extract_docx_formatting(file_path: str) -> Dict[str, Any]:
    try:
        import docx
        doc = docx.Document(file_path)
        fonts = set()
        colors = set()
        sizes = []
        text_content = []
        
        for p in doc.paragraphs:
            if p.text.strip():
                text_content.append(p.text)
            for run in p.runs:
                if run.font.name:
                    fonts.add(_clean_font_name(run.font.name))
                if run.font.size:
                    sizes.append(run.font.size.pt)
                if run.font.color and run.font.color.rgb:
                    colors.add(f"#{run.font.color.rgb}")
                    
        avg_size = sum(sizes) / len(sizes) if sizes else 11.5
        font_list = list(fonts)[:5] if fonts else ["Calibri", "Arial"]
        color_list = list(colors)[:5] if colors else ["#0F172A"]
        
        return {
            "text": "\n\n".join(text_content),
            "design_intelligence": {
                "font_families": font_list,
                "text_colors": color_list,
                "avg_font_size": round(avg_size, 1),
                "heading_font_size": round(max(sizes), 1) if sizes else 16.0,
                "body_font_size": round(min(sizes), 1) if sizes else 11.0,
                "page_count": 1,
                "document_type": "Microsoft Word (DOCX)"
            }
        }
    except Exception as e:
        print(f"DOCX extraction error: {e}")
        return {"text": "", "design_intelligence": {}}

def extract_file_content(file_path: str) -> Dict[str, Any]:
    ext = file_path.lower().split('.')[-1]
    if ext == 'pdf':
        return extract_pdf_formatting(file_path)
    elif ext in ['docx', 'doc']:
        return extract_docx_formatting(file_path)
    else:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            text = f.read()
        return {
            "text": text,
            "design_intelligence": {
                "font_families": ["Plain Text / Monospace"],
                "text_colors": ["#0F172A"],
                "avg_font_size": 11.0,
                "heading_font_size": 14.0,
                "body_font_size": 11.0,
                "page_count": 1,
                "document_type": "Plain Text (TXT)"
            }
        }
