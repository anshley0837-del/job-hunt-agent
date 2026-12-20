from tools.resume import read_pdf, extract_profile
from tools.search import search_jobs
from tools.scorer import rank_jobs
from tools.letter import write_cover_letter

profile = extract_profile(read_pdf("resume.pdf"))
jobs = search_jobs("python", max_results=5)
ranked = rank_jobs(profile, jobs)

best = ranked[0]
print(f"Best job: {best['title']} (Score: {best['score']})\n")

letter = write_cover_letter(profile, best)
print(letter)