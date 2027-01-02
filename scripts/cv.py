"""Builds assets/docs/soumik-chatterjee-cv.pdf, two pages. Run it with python3 scripts/cv.py"""
import json
import os
import sys

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.platypus import (Flowable, HRFlowable, KeepTogether, Paragraph,
                                SimpleDocTemplate, Spacer)

BODY = float(sys.argv[1]) if len(sys.argv) > 1 else 10.1
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'docs', 'soumik-chatterjee-cv.pdf')
BLUE = colors.HexColor('#1A5FD0')
INK = colors.black
LM = RM = 40
W = A4[0] - LM - RM

doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=LM, rightMargin=RM, topMargin=30, bottomMargin=28,
                        title='Soumik Chatterjee CV', author='Soumik Chatterjee')

# The businesses on the Business Growth page, from the same list the site uses,
# so the count and the countries on the CV never drift from the page.
BIZ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'businesses.json'), encoding='utf-8'))['businesses']
SHORT = {'United Kingdom': 'the UK', 'United States': 'the US'}
BIZ_COUNTRIES = []
for b in BIZ:
    c = b['place'].split(', ')[-1]
    c = SHORT.get(c, c)
    if c not in BIZ_COUNTRIES:
        BIZ_COUNTRIES.append(c)
BIZ_WHERE = BIZ_COUNTRIES[0] if len(BIZ_COUNTRIES) == 1 else ', '.join(BIZ_COUNTRIES[:-1]) + ' and ' + BIZ_COUNTRIES[-1]

HL1 = 'Corporate AI Trainer Who Builds | AI RevOps and GTM Engineer | Founder, CosmikWork'
HL2 = 'Claude, OpenAI, Gemini and GitHub Copilot | 10+ years across software, operations and teaching'
hl_size = min(11.0, (W - 13) / max(stringWidth(HL1, 'Helvetica-Bold', 1), stringWidth(HL2, 'Helvetica-Bold', 1)))

name = ParagraphStyle('name', fontName='Helvetica-Bold', fontSize=20, leading=23, textColor=INK)
headline = ParagraphStyle('headline', fontName='Helvetica-Bold', fontSize=hl_size, leading=hl_size * 1.28, textColor=BLUE)
contact = ParagraphStyle('contact', fontName='Helvetica', fontSize=BODY - 0.6, leading=(BODY - 0.6) * 1.3, textColor=INK, spaceBefore=2)
sec = ParagraphStyle('sec', fontName='Helvetica-Bold', fontSize=BODY + 1.6, leading=(BODY + 1.6) * 1.2, textColor=BLUE,
                     spaceBefore=7, spaceAfter=1.5, keepWithNext=1)
body = ParagraphStyle('body', fontName='Helvetica', fontSize=BODY, leading=BODY * 1.24, textColor=INK)
bul = ParagraphStyle('bul', parent=body, leftIndent=11, bulletIndent=1.5, spaceAfter=0.8)
skill = ParagraphStyle('skill', parent=body, spaceAfter=1.6)
sub = ParagraphStyle('sub', parent=body, fontSize=BODY - 0.2, leading=(BODY - 0.2) * 1.25, textColor=BLUE, spaceAfter=1.5)

S = []


class RoleRow(Flowable):
    """Role title on the left and dates on the right, on one baseline, so text extraction keeps them on one line."""

    def __init__(self, title, when):
        super().__init__()
        self.title, self.when = title, when
        self.fs = BODY + 0.6
        self.height = self.fs * 1.3

    def wrap(self, aw, ah):
        self.aw = aw
        return aw, self.height

    def draw(self):
        c = self.canv
        y = self.height - self.fs
        c.setFillColor(INK)
        c.setFont('Helvetica-Bold', self.fs)
        c.drawString(0, y, self.title)
        c.setFont('Helvetica', self.fs - 0.6)
        c.drawRightString(self.aw, y, self.when)


def section(t):
    S.append(Paragraph(t, sec))
    S.append(HRFlowable(width='100%', thickness=0.6, color=INK, spaceAfter=3))


def L(u, t=None):
    return '<link href="%s" color="#1A5FD0">%s</link>' % (u, t or u)


def role(title, when, where, items, keep_all=False):
    block = [Spacer(1, 3), RoleRow(title, when), Paragraph(where, sub)]
    block += [Paragraph(i, bul, bulletText='•') for i in items]
    if keep_all:
        S.append(KeepTogether(block))
        return
    # keep the title with its first bullet, let long roles break after that
    S.append(KeepTogether(block[:4]))
    S.extend(block[4:])


def bullets(items):
    for i in items:
        S.append(Paragraph(i, bul, bulletText='•'))


# ---------- header ----------
S.append(Paragraph('SOUMIK CHATTERJEE', name))
S.append(Paragraph(HL1 + '<br/>' + HL2, headline))
S.append(Paragraph('Kolkata, India | soumik2808@gmail.com | +91 84202 70119<br/>%s | %s | %s' % (
    L('https://cosmik.work'), L('https://www.linkedin.com/in/soumikaispecialist'), L('https://github.com/pymikofficial')), contact))

# ---------- summary ----------
section('SUMMARY')
S.append(Paragraph(
    'AI trainer who builds, with 10+ years across software engineering at Accenture, client operations, recruiting and teaching. '
    'Through CosmikWork, his one-person firm, he runs AI training for companies and universities and helps businesses of any size get online, win customers and save time. '
    'Full time, he owns tools, automation and RevOps at Floatbot, so he teaches what he builds every day. '
    'Recent results include a <b>9-system growth engine</b> tracking a <b>$1.47M CAD pipeline</b> and saving the founder <b>20 to 30 hours a month</b>, '
    '<b>TriageOps</b> with <b>900+ automated tests</b>, <b>14 live tools</b>, <b>90%+ client retention</b> for 3 years at CampK12 while recruiting, '
    'onboarding and training a <b>400+ instructor workforce</b>, and <b>1,200+ students</b> mentored since 2016, 500+ of them in college.', body))

# ---------- experience ----------
section('EXPERIENCE')

role('AI RevOps Engineer', 'Dec 2026 to present',
     'Floatbot (US conversational AI for insurance, lending and healthcare) | Remote | Full time', [
    'Started by owning <b>tools and automation</b> for sales, marketing and other verticals. Owner of all tools, including '
    '<b>HubSpot, Clay and Claude</b>, and admin for the GTM team.',
    'Early on, tiered a <b>6,000+ contact campaign</b> into send, verify, hold and remove, and fixed the verification and pacing gaps '
    'behind its bounces, so the first <b>150+ emails went out with 0 bounces</b>.',
    'Built an <b>A-grade account tracker</b>, ran a Clay pilot with <b>80%+ validated emails</b> and built a '
    '<b>Claude flow for LinkedIn invites</b>.',
])

role('Founder', 'Feb 2026 to present',
     'CosmikWork (Udyam-registered one-person firm) | Kolkata, with clients worldwide | https://cosmik.work', [
    '<b>AI in the Room</b>, AI training in person only, for companies and colleges in India and abroad. Designed a curriculum of '
    '<b>12 hands-on labs in 4 levels</b>, from novice to expert, with Claude as the main tool. %s' % L('https://cosmik.work/ai-training'),
    '<b>Business Growth</b>, websites, customer pipelines and time-saving systems for businesses of any size. '
    '<b>%d businesses</b> so far, in %s. %s' % (len(BIZ), BIZ_WHERE, L('https://growth.cosmik.work')),
    '<b>God Crew</b> (Toronto, 24/7 biohazard and trauma scene cleanup), AI Specialist, Growth Systems and Automation. '
    'Built the growth engine from scratch with Apollo.io, n8n and Claude Code. <b>9 pipeline systems</b> feed one live sales dashboard tracking '
    '<b>2,314 prospects across 924 companies and $1,471,100 CAD</b>, saving the founder <b>20 to 30 hours a month</b>, built within 90 days. '
    'Pipelines booked <b>60+ qualified calls a month</b>, alongside <b>MRR up roughly 30%%</b>. Dashboard proof at %s' % L('https://bit.ly/GodCrew_pipelines_Soumik'),
    'At God Crew, also recommended an in-house CRM in place of a HubSpot renewal, proposed an ElevenLabs and Vapi voice AI setup in place of a '
    '<b>60 to 80 person</b> sales hiring plan, onboarded the top 12 of <b>100+ influencer leads</b> as affiliates, ran a direct mail campaign to '
    '<b>1,579 GTA households</b> and wrote <b>9 SOPs</b>.',
    '<b>Navgurukul Foundation</b>, Placement Outreach Manager, placement drive. Contacted <b>2,093 companies</b>, '
    'signed <b>31 hiring partners against a target of 25 (124%)</b>, led 3 interns and drove a <b>73.9% JD approval rate</b>.',
    '<b>Vokido (UK)</b>, Growth Consultant, Founders\' Office. Designed the pan-India partner centre model '
    '(<b>30% recurring commission</b>) and a <b>1,000-centre</b> outreach plan.',
])

role('Gen AI Corporate Trainer', 'Sep 2026 to present',
     'Independent | In English, Bengali and Hindi, in person and online | Claude, OpenAI, Gemini and GitHub Copilot', [
    '<b>Simplilearn</b>, associated with the Oxford AI programmes. Takes <b>2 Oxford Saïd Business School cohorts</b> from '
    'live induction through <b>12 weekly forum sessions</b> to project evaluation within <b>72 hours</b>.',
    '<b>Masters\' Union</b>, Guest Trainer. Paid <b>100-minute</b> live webinar, built live with Make.com and Claude Code.',
    '<b>99python.ai</b>, Founder. His own platform taking learners from zero to expert in Python and AI, through to Claude and OpenAI '
    'certification prep, <b>99 lessons per course</b> with recaps in English, Bengali and Hindi. %s' % L('https://www.99python.ai'),
])

role('Fellow Leader, Maths and Computer (Grades 5 to 12)', 'Apr 2024 to Mar 2026',
     'Teach For India (education nonprofit) | Kolkata | KECT Academy, St. Patrick\'s Day School (Dhapa)', [
    'Introduced an AI-assisted lesson prep workflow that <b>cut teacher prep time by 40%</b> across Maths and Computer studies.',
    'Ran a repeatable assess, track and intervene cycle for <b>500+ students</b> in two schools (80 taught daily), lifting average class '
    'assessment scores by <b>20%</b>.',
    'Engaged <b>300+ parents and staff</b> through structured progress updates and managed CSR partner Axis Max Life Insurance.',
    'Moved teachers\' handwritten records into a shared Notion workspace with a co-fellow and got other teachers to adopt it.',
])

role('Freelance Graduate Trainer and Recruiter, Computer Science and AI', 'Apr 2023 to Apr 2024',
     'Freelance | Kolkata and remote', [
    'Trained graduates and college students in Computer Science and AI/ML for placement readiness.',
    'Placed candidates from this pool with clients in Australia, the US, the UK and the UAE.',
])

role('Recruitment and Operations Manager', 'Mar 2020 to Apr 2023',
     'CampK12 (US-based online coding and AI education startup) | Remote, serving India, US, UK, UAE and Australia', [
    'Recruited, onboarded and trained a <b>400+ instructor workforce</b>, 99% of them college students, standardising the recruit, onboard '
    'and match process.',
    'Automated repeat instructor outreach over the WhatsApp API, <b>cutting manual outreach effort by 30%</b>.',
    'Matched instructors to clients across five countries, holding <b>90%+ client retention for 3 years</b>, including saving a US '
    'customer\'s year-long subscription with a bilingual instructor.',
    'Used SQL and LeadSquared CRM heavily for 3 years, and worked with the teams building and maintaining the student LMS.',
    'Also taught school students coding online as an instructor from Apr 2020 to Mar 2021.',
])

role('Senior Software Engineering Analyst', 'Apr 2015 to Mar 2019',
     'Accenture | Chennai and Hyderabad', [
    'Built <b>Python automation frameworks</b> for clients including UCI Hospital and Bank of America, <b>reducing post-deployment '
    'defects by 15%</b>.',
    'Built web applications and REST APIs in Python (Django, Flask) and SQL for UCI Hospital, handling sensitive healthcare data.',
    'Built Sankey chart analytics in Python and R for UCI Hospital as sole developer, earning a client testimonial.',
    'Contributed to internal Machine Learning and Data Science initiatives, building predictive models.',
    'Bridged US, UAE and European clients with engineering teams, onboarding clients directly in the final 1.5 years.',
    'Ran internal Python training and taught cohorts of senior leaders on a self-designed curriculum.',
], keep_all=True)

# ---------- projects ----------
section('PROJECTS, FLAGSHIP AI BUILDS')
bullets([
    '<b>TriageOps</b>, an AI service desk for IT managed service providers with RAG, evals and an MCP server. Live since 4 Nov 2026, '
    'with <b>900+ automated tests</b> on every push. %s' % L('https://triageops.vercel.app'),
    '<b>Claude Code team kit</b>, Build 1 of 4 mapped to the Claude Certified Architect, Foundations exam guide, covering CLAUDE.md layers, '
    'path-scoped rules, skills, MCP setup, plan mode and session handling. %s' % L('https://github.com/pymikofficial/claude-code-team-kit'),
    '<b>14 live tools</b> built solo, 12 of them with the Claude API, including Process Mapper, SOP Generator, Meeting Minutes Extractor '
    'and Executive Briefing Generator, plus two Chrome extensions with <b>580+ users</b> and public user reviews of Blur Background on the %s. %s' % (
        L('https://chromewebstore.google.com/detail/jdlienijidakhdofpcinjdomgpbecgle/reviews', 'Chrome Web Store'), L('https://cosmik.work/shipped')),
])

# ---------- skills ----------
section('SKILLS')
for line in [
    '<b>AI engineering</b> Generative AI, agentic AI and workflow design, prompt engineering, RAG, evals, MCP tool integration, '
    'model comparison across Claude, OpenAI and Gemini, context management, automated testing',
    '<b>GTM and business systems</b> outbound prospecting, lead enrichment, CRM pipelines, KPI dashboards, process mapping, SOPs. '
    'Automation and CRM tools include Make.com (2 years), n8n (1 year) and HubSpot (1 year).',
    '<b>Training</b> delivered in English and Bengali (native) and Hindi (fluent), curriculum design, live build sessions, learner assessment and tracking, team handover and training',
    '<b>Data science and ML</b> statistics and hypothesis testing, regression, tree models and boosting, clustering, time series, '
    'neural networks, NLP and transformers, from the Great Lakes PG and project work',
    '<b>Shipped with</b> Python, SQL, Django, Flask, R, React, Next.js, Supabase, Claude API, Claude Code, MCP, n8n, Make.com, Apollo.io, '
    'WhatsApp API, Notion, GitHub Actions, LeadSquared, Netlify, Vercel',
    '<b>Also worked with</b> ChatGPT, Gemini, GitHub Copilot, Google Cloud, pandas, FastAPI, Docker, Clay, HubSpot (admin), GoHighLevel, '
    'Google Workspace, Slack',
]:
    S.append(Paragraph(line, skill))

# ---------- education ----------
section('EDUCATION AND CERTIFICATIONS')
bullets([
    '<b>PG Certificate, Data Science and Engineering</b>, Great Lakes Institute, Apr 2019 to Mar 2020',
    '<b>B.Tech, Computer Science</b>, CIEM (WBUT), 2014',
    '<b>Claude Certified Architect, Foundations (CCAR-F)</b> and <b>OpenAI Foundations</b> certifications, in preparation',
])

doc.build(S)
print('wrote', os.path.abspath(OUT))
