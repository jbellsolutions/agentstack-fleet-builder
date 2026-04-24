"""
Social SDR Configuration
Shared settings for all automation skills.
"""

import os
from pathlib import Path

# =============================================================================
# PATHS
# =============================================================================
BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / "social_sdr.db"
LOG_DIR = BASE_DIR / "logs"
LOG_DIR.mkdir(exist_ok=True)

# =============================================================================
# BROWSER USE SETTINGS
# =============================================================================
BROWSER_USE_CLOUD_API_KEY = os.environ.get("BROWSER_USE_CLOUD_API_KEY", "")
ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
LLM_MODEL = "claude-sonnet-4-20250514"

# Browser Use Agent settings
BROWSER_HEADLESS = False  # Set True for production / background runs
BROWSER_TIMEOUT = 120  # seconds per browser action

# =============================================================================
# DAILY LIMITS  (STRICT - exceeding = account ban)
# =============================================================================
LIMITS = {
    "facebook": {
        "friend_requests_per_day": 20,
        "dms_per_day": 30,            # playbook says 50, we use 30 for safety
        "comments_per_group_per_day": 5,
        "posts_per_group_per_day": 1,
        "groups_per_session": 5,
    },
    "instagram": {
        "follows_per_day": 50,
        "dms_per_day": 30,
        "comments_per_day": 40,
        "likes_per_day": 80,
        "unfollow_after_days": 7,
    },
}

# =============================================================================
# HUMAN-LIKE DELAY RANGES  (seconds)
# =============================================================================
DELAY_BETWEEN_ACTIONS = (30, 120)      # general pause between major actions
DELAY_BETWEEN_COMMENTS = (20, 60)      # pause between commenting on posts
DELAY_BETWEEN_DMS = (45, 150)          # pause between sending DMs
DELAY_BETWEEN_FOLLOWS = (15, 45)       # pause between follows
DELAY_PAGE_LOAD = (3, 8)               # wait for page to load
DELAY_TYPING = (0.05, 0.15)           # per-character typing delay

# =============================================================================
# TARGET INDUSTRIES
# =============================================================================
TARGET_INDUSTRIES = [
    "agency owners",
    "digital marketing agency",
    "e-commerce",
    "SaaS",
    "professional services",
    "home services",
    "insurance",
    "staffing agency",
    "real estate",
    "coaching",
    "consulting",
    "small business owners",
]

# Keywords to search for groups / accounts
TARGET_KEYWORDS = [
    "AI for business",
    "virtual assistant",
    "business automation",
    "agency owners",
    "digital marketing",
    "small business growth",
    "e-commerce entrepreneurs",
    "SaaS founders",
    "home services business",
    "insurance agents",
    "staffing agency owners",
    "AI assistants",
    "business efficiency",
    "outsourcing",
]

# =============================================================================
# DM TEMPLATES
# Each list is a pool to randomly pick from.  Placeholders: {name}, {topic},
# {group_name}, {post_topic}, {industry}
# =============================================================================
DM_TEMPLATES = {
    "fb_opener": [
        "Hey {name}! Saw your comment in {group_name} about {topic} -- really resonated with me. How long have you been working in that space?",
        "Hi {name}, noticed we're both in {group_name}. What's your biggest challenge with {topic} right now?",
        "Hey {name}! Your take on {topic} in {group_name} was spot on. Would love to connect -- what do you do?",
        "Hi {name}! We seem to run in the same circles. What kind of business are you running?",
        "Hey {name}, just came across your profile from {group_name}. Always great to connect with people in the {industry} space!",
    ],
    "fb_rapport": [
        "That's awesome! How long have you been doing that?",
        "Oh nice, I love that. What got you started in {industry}?",
        "That's really cool. What's been the biggest win for you lately?",
        "Interesting! What does a typical day look like for you?",
        "That's great. Are you doing that solo or do you have a team?",
    ],
    "fb_qualify": [
        "Curious -- do you use any AI tools or virtual assistants in your business?",
        "Have you ever thought about bringing on help to handle the repetitive stuff?",
        "What's the one task you wish you could just hand off to someone tomorrow?",
        "Are you handling all the admin and ops yourself, or do you have support?",
        "If you could clone yourself for one part of your business, what would it be?",
    ],
    "fb_cta": [
        "I actually help {industry} businesses with that exact thing. Would you be open to a quick 15-min call? No pitch, just want to see if I can point you in the right direction.",
        "We've been helping businesses like yours offload that kind of work. Want to hop on a quick call this week? I'll share what's been working.",
        "I'd love to share some ideas that might help. Would a short call work for you this week?",
        "I think I might be able to help with that. Want to grab 15 minutes this week? Totally casual.",
    ],
    "ig_opener": [
        "Hey {name}! Love your content about {topic}. What inspired you to get into that?",
        "Hi {name}! Your recent post on {topic} was great. Are you seeing good results with that?",
        "Hey! Really liked your take on {topic}. How long have you been in {industry}?",
        "Hi {name}, your content is solid! What's your biggest focus right now in your business?",
    ],
    "ig_rapport": [
        "That's awesome! What's been your biggest win recently?",
        "Love that approach. How has it been working for you?",
        "That's really cool. What got you started?",
        "Nice! Are you doing that full-time?",
    ],
    "ig_qualify": [
        "Have you looked into using AI assistants for any of that?",
        "What's the one thing in your business that takes up way too much time?",
        "Do you have a team helping you, or are you doing it all solo?",
        "If you could automate one thing in your business, what would it be?",
    ],
    "ig_cta": [
        "I actually help businesses like yours with exactly that. Would you be down for a quick chat? No sales pitch, just want to see if I can help.",
        "We've been getting great results helping {industry} businesses with that. Want to hop on a quick call?",
    ],
}

# =============================================================================
# COMMENT TEMPLATES
# For group engagement -- natural, value-adding, opens conversation loops
# Placeholders: {topic}, {name}, {industry}
# =============================================================================
COMMENT_TEMPLATES = {
    "engagement_starters": [
        "Great question! I've been thinking about this a lot lately. What's worked best for you so far?",
        "Love this topic. The biggest thing I've seen work is starting small and iterating. Anyone else finding that?",
        "This is so relevant right now. {name}, have you tried any AI tools for this?",
        "Really appreciate you sharing this. What's been your biggest takeaway?",
        "Solid point! I've seen a lot of businesses struggle with this. What's everyone else's experience?",
        "This is something I talk about a lot with {industry} folks. The key is having the right systems in place first.",
        "100% agree. The businesses that figure this out early have such an advantage.",
        "Great discussion! What's the one thing that's made the biggest difference for you?",
    ],
    "value_add": [
        "From what I've seen, the businesses that nail this usually focus on one thing: getting the right people (or AI) handling the repetitive tasks. Game changer.",
        "One thing that's been working really well for my clients is using AI assistants for the admin side. Frees up so much time for growth.",
        "The 80/20 rule applies here big time. Most businesses spend 80% of their time on stuff that doesn't directly make money. Worth auditing.",
        "Something that might help -- have you mapped out which tasks are costing you the most time vs. revenue? Eye-opening exercise.",
        "I've noticed the most successful people in {industry} all have one thing in common: they're really good at delegating the ops side.",
    ],
    "question_openers": [
        "Curious -- how many hours a week do you think you spend on admin/ops vs. actually growing the business?",
        "Has anyone here tried using AI for {topic}? What was your experience?",
        "What's the one thing in your business you wish you could automate tomorrow?",
        "For those of you running {industry} businesses -- what's your biggest bottleneck right now?",
        "Quick question for the group -- if you could hire someone to handle just ONE thing, what would it be?",
    ],
}

# =============================================================================
# GROUP POST TEMPLATES
# Placeholders: {industry}
# =============================================================================
POST_TEMPLATES = {
    "connection": [
        "Let's get connected! How long have you been in {industry} and what's your biggest challenge with AI right now?",
        "Happy to be in this group! I work with {industry} businesses on getting more done with less. What does everyone here do?",
        "New here and loving the energy! What's everyone working on this week?",
        "Let's network! Drop what you do and your biggest win this month below.",
    ],
    "engagement": [
        "Who here has tried using AI assistants in their business? What was your experience?",
        "What's the one task in your business you wish you could hand off to someone tomorrow?",
        "Honest question -- what's the biggest time-waster in your business right now?",
        "If you could add one person (or AI) to your team tomorrow to handle anything, what would they do?",
        "What's one thing that's working really well in your business right now? Let's share wins!",
    ],
    "model_call": [
        "Looking for 3-5 {industry} business owners who want to test out an AI assistant for free. DM me if interested.",
        "Running a case study -- looking for {industry} businesses that want to save 10+ hours a week. Comment 'interested' and I'll reach out.",
        "We're looking for {industry} professionals to be part of our pilot program. No cost, just feedback. Who's in?",
    ],
}

# =============================================================================
# VPS / COLD EMAIL DASHBOARD (future integration)
# =============================================================================
VPS_HOST = "134.122.17.43"
VPS_DASHBOARD_URL = f"http://{VPS_HOST}:3000"

# =============================================================================
# BUSINESS IDENTITY
# =============================================================================
BUSINESS_NAME = "AI Integrators"
BUSINESS_FORMERLY = "TenXVA"
OWNER_NAME = "Justin Bellware"
OFFER_PLACEMENT = "$1,000 placement fee"
OFFER_MARKETPLACE_TIERS = "$97-$1,000/mo"
