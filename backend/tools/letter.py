from tools.llm import call_llm


def write_cover_letter(profile: dict, job: dict) -> str:
    """Ek job ke liye candidate ke profile se cover letter likhta hai."""
    prompt = f"""
Tum ek professional career coach ho. Neeche candidate ke profile aur job ke
hisaab se ek short cover letter likho.

Rules:
- English mein likho, 150-200 words
- Sirf wahi skills aur experience likho jo profile mein hain, kuch jhooth ya
  invent mat karo
- Job ke matching skills par focus karo: {", ".join(job.get("matching_skills", []))}
- Missing skills ko chhupao mat, par unke baare mein seekhne ki ichha dikhao
  (agar relevant ho)
- Sirf letter ka text do, koi extra explanation nahi

Candidate profile:
Name: {profile.get("name", "")}
Skills: {", ".join(profile.get("skills", []))}
Experience: {profile.get("experience_years", 0)} years
Summary: {profile.get("summary", "")}

Job:
Title: {job["title"]}
Description: {job["snippet"]}
"""
    return call_llm(prompt).strip()