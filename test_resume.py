from tools.resume import read_pdf, extract_profile

text = read_pdf("resume.pdf")
print("Text length:", len(text))

profile = extract_profile(text)
print(profile)