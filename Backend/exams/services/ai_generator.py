import json
import re
from django.conf import settings
from groq import Groq

client = Groq(api_key=settings.GROQ_API_KEY)


def generate_mcq_from_text(extracted_text, num_questions=10, difficulty='mixed'):
    difficulty_instruction = {
        'easy':   'Generate easy questions suitable for beginners.',
        'medium': 'Generate medium difficulty questions requiring understanding.',
        'hard':   'Generate hard questions requiring deep analysis and application.',
        'mixed':  'Generate a mix of easy, medium, and hard questions.',
    }.get(difficulty, 'Generate a mix of difficulty levels.')

    prompt = f"""You are an expert exam question creator. Based on the following study material, generate exactly {num_questions} multiple choice questions.

{difficulty_instruction}

Study Material:
\"\"\"
{extracted_text[:8000]}
\"\"\"

Rules:
1. Each question must have exactly 4 options (A, B, C, D)
2. Only one option must be correct
3. Make options plausible and not obviously wrong
4. Include a brief explanation for the correct answer
5. Questions should test understanding, not just memorization

Return ONLY a valid JSON array with no extra text, markdown, or code blocks. Format:
[
  {{
    "question_text": "What is...?",
    "option_a": "First option",
    "option_b": "Second option",
    "option_c": "Third option",
    "option_d": "Fourth option",
    "correct_option": "A",
    "explanation": "Brief explanation why A is correct"
  }}
]"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are an expert MCQ question generator. Always respond with valid JSON only. No markdown, no code blocks, just raw JSON array."},
            {"role": "user",   "content": prompt}
        ],
        temperature=0.7,
        max_tokens=4000,
    )

    raw = response.choices[0].message.content.strip()

    # Clean markdown code blocks if present
    raw = re.sub(r'```json\s*', '', raw)
    raw = re.sub(r'```\s*',     '', raw)
    raw = raw.strip()

    # Find JSON array in response
    start = raw.find('[')
    end   = raw.rfind(']') + 1
    if start != -1 and end > start:
        raw = raw[start:end]

    questions = json.loads(raw)

    # Validate and normalize
    validated = []
    for i, q in enumerate(questions):
        validated.append({
            'question_text':  str(q.get('question_text', '')).strip(),
            'option_a':       str(q.get('option_a', '')).strip(),
            'option_b':       str(q.get('option_b', '')).strip(),
            'option_c':       str(q.get('option_c', '')).strip(),
            'option_d':       str(q.get('option_d', '')).strip(),
            'correct_option': str(q.get('correct_option', 'A')).strip().upper(),
            'explanation':    str(q.get('explanation', '')).strip(),
            'marks':          1,
            'order':          i + 1,
        })

    return validated


def extract_text_from_pdf(file):
    import PyPDF2
    reader = PyPDF2.PdfReader(file)
    text = ''
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + '\n'
    return text.strip()


def extract_text_from_docx(file):
    import docx
    doc = docx.Document(file)
    text = '\n'.join([para.text for para in doc.paragraphs if para.text.strip()])
    return text.strip()