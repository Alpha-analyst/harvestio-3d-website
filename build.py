#!/usr/bin/env python3
"""Generates index.html for the Harvestio scroll story."""
from urllib.parse import quote
from html import escape

def wm(name, w=1280):
    """Wikimedia Commons thumbnail URL for a file name (standard bucket sizes only)."""
    import hashlib
    fn = name.replace(' ', '_')
    h = hashlib.md5(fn.encode('utf-8')).hexdigest()
    q = quote(fn, safe='')
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}"

PHOTOS = {
    'pepperVine': ('Black Pepper on Jackfruit Tree - Kerala - IMG 3623.jpg', 'Varghese K James', 'CC BY 4.0', 'Black pepper vine climbing a jackfruit tree in Kerala'),
    'pepperFruit': ('Black Pepper (Piper nigrum) fruits.jpg', 'K Hari Krishnan', 'CC BY-SA 3.0', 'Green pepper spikes on the vine'),
    'cardamomPlant': ("It wasn't pepper season, but we managed to photograph Cardamom (27944966144).jpg", 'shankar s.', 'CC BY 2.0', 'Cardamom pods growing at the base of the plant'),
    'cardamom': ('Green Cardamom Pods.jpg', 'Misterneedlemouse', 'CC0', 'Dried green cardamom pods in a stone bowl'),
    'turmericHand': ('Turmeric rhizome.jpg', 'Schlawensko', 'CC BY-SA 4.0', 'Freshly dug turmeric rhizome held in a hand'),
    'turmeric': ('Curcuma longa roots.jpg', 'Simon A. Eugster', 'CC BY-SA 3.0', 'Turmeric roots and ground turmeric'),
    'chilli': ('Red peppers drying in the sun.JPG', 'Clementina', 'CC BY-SA 3.0', 'Red chillies drying in the sun on mats'),
    'nutmeg': ('Nutmeg fruit with mace.jpg', 'Schlawensko', 'CC BY-SA 4.0', 'Split nutmeg fruit showing red mace'),
    'cloves': ('Cloves on wood surface.jpg', 'FunkyMonkey MP', 'CC0', 'Dried cloves on a wooden board'),
    'coffee': ('Ripe Seeds Coffee Robusta Coorg Karnataka India Feb24 D72 25688.jpg', 'Timothy A. Gonsalves', 'CC BY-SA 4.0', 'Ripe red coffee cherries on the branch'),
    'coffeeEstate': ('Coffee Coconuts Pepper Estate Coorg Feb24 A7C 09365.jpg', 'Timothy A. Gonsalves', 'CC BY-SA 4.0', 'Shade-grown coffee estate with pepper and coconut'),
    'cashewWork': ('Factory workers engaged in deshelling, scooping, and kernel separation of cashew nuts.jpg', 'Sandeep Vengurlekar', 'CC0', 'Cashew nuts being shelled and sorted by hand'),
    'cashewApple': ('Cashew apple with nut - Caju.jpg', 'Ben Tavener', 'CC BY 2.0', 'Cashew apples with the nut attached'),
}
LAND = {
    'hills': ('Tea plantations in Kannan Devan Hills - panoramio.jpg', 'Saminathan Suresh', 'CC BY-SA 3.0', 'Plantations of the Kannan Devan Hills, Idukki'),
    'munnar': ('Munnar 25-10-10 13-52-43-764.jpg', 'Starry Pine', 'CC0', 'Kolukkumalai hills, Theni district'),
    'pepperFarm': ('Pfefferplantage im Seeds of Hope Projekt im Lake Periyar Nationalpark.jpg', 'Bäuerliche Erzeugergemeinschaft Schwäbisch Hall', 'CC BY-SA 4.0', 'Pepper plantation near Lake Periyar'),
    'cardamomFarm': ('View of cardamom plantation.jpg', 'TEKSENG MOS', 'CC BY-SA 4.0', 'Cardamom plantation'),
    'turmericField': ('Turmeric field.jpg', 'Thamizhpparithi Maari', 'CC BY-SA 3.0', 'Turmeric field in Tamil Nadu'),
    'chilliFarm': ('Chilli farm Chamarajanagar District IMG20170828084519.jpg', 'T. R. Shankar Raman', 'CC BY-SA 3.0', 'Chilli farm'),
    'wayanad': ('Banasura hills from View Point Wayanad Resort, Pulinjal (19).jpg', 'Vinayaraj', 'CC BY-SA 4.0', 'Banasura hills, Wayanad'),
    'coffeeLand': ('Coffee Shade Trees Paddy Fields Coorg Feb24 R16 07670.jpg', 'Timothy A. Gonsalves', 'CC BY-SA 4.0', 'Shade trees for coffee on the hill slope'),
    'cashewFarm': ('Cashew Plantations in Dodamarg, Sindhudurg, Maharashtra, India.jpg', 'Rohitjahnavi', 'CC0', 'Cashew plantation'),
    'teaHills': ('Tea plantations in Kannan Devan Hills (1).jpg', 'ANURAJ R V', 'CC BY-SA 4.0', 'Hills of Idukki district'),
    'port': ('View of Vallarpadam Container Terminal from a boat, Kochi.jpg', 'Aliva Sahoo', 'CC BY-SA 4.0', 'Vallarpadam container terminal, Kochi'),
    'lake': ('Mattupetty Lake View.jpg', 'Ingo Mehling', 'CC BY-SA 4.0', 'Mattupetty reservoir, Kannan Devan Hills'),
}
LIC_URL = {
    'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
    'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
    'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
    'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
}

def img(key, w=1280, cls='', eager=False):
    f, by, lic, alt = PHOTOS[key]
    lazy = '' if eager else 'loading="lazy" '
    klass = f' class="{cls}"' if cls else ''
    return (f'<img src="{wm(f, w)}" srcset="{wm(f, 500)} 500w, {wm(f, 960)} 960w, {wm(f, 1280)} 1280w" '
            f'sizes="(max-width: 760px) 92vw, 46vw" alt="{escape(alt)}" '
            f'{lazy}decoding="async"{klass}>')

CHAPTERS = [
    dict(id='pepper', type='pepper', bg='#0a3a2c', ink='light', land='pepperFarm', lot='01', where='Wayanad, Kerala', word='Pepper',
         title='Black pepper', main='pepperVine', inset='pepperFruit',
         hook='It climbs a tree for years before it gives a single harvest.',
         body=['In the Wayanad hills, pepper vines are trained up shade trees such as jackfruit and silver oak. When the spikes turn from green to red, growers pick them by hand, cluster by cluster.',
               'The berries dry in the sun until they darken and wrinkle. That wrinkle is how you know a lot is ready to travel.'],
         journey=[('Source', 'Vines on shade trees in the Western Ghats'), ('Harvest', 'Picked by hand as the berries turn red'), ('Process', 'Sun-dried until dark and wrinkled'), ('Export', 'Cleaned, graded and packed to your spec'), ('Table', 'Ground fresh over a meal')]),
    dict(id='cardamom', type='cardamom', bg='#0a3a2c', ink='light', land='cardamomFarm', lot='02', where='Idukki, Kerala and Theni, Tamil Nadu', word='Cardamom',
         title='Green cardamom', main='cardamomPlant', inset='cardamom',
         hook='The queen of spices, picked one pod at a time.',
         body=['Cardamom grows under tall shade in the Cardamom Hills along the Kerala and Tamil Nadu border. Pickers return to the same plants every few weeks and take only the pods that are ready.',
               'The pods are dried in warm, controlled air so they keep their green colour and their perfume.'],
         journey=[('Source', 'Shaded estates in the Cardamom Hills'), ('Harvest', 'Ripe pods picked by hand, round after round'), ('Process', 'Dried in warm air to keep the colour'), ('Export', 'Graded by size and colour, then packed'), ('Table', 'Crushed into chai, sweets and biryani')]),
    dict(id='turmeric', type='turmeric', bg='#0a3a2c', ink='light', land='turmericField', lot='03', where='Erode, Tamil Nadu', word='Turmeric',
         title='Erode turmeric', main='turmericHand', inset='turmeric',
         hook="Erode turmeric is known by its colour, and that colour is earned in the yard.",
         body=['After harvest the rhizomes are boiled until soft, dried in open yards and polished until they glow. Buyers at the Erode market judge a lot by that deep gold.',
               'Erode turmeric carries a Geographical Indication tag, a mark of the place and the practice behind it.'],
         journey=[('Source', 'Turmeric fields of Erode district'), ('Harvest', 'Rhizomes dug and washed clean'), ('Process', 'Boiled, sun-dried and polished'), ('Export', 'Whole fingers or ground, packed to order'), ('Table', 'Colour in curries, rice and dyes')]),
    dict(id='chilli', type='chilli', bg='#0a3a2c', ink='light', land='chilliFarm', lot='04', where='Dry belt, Tamil Nadu', word='Chilli',
         title='Red chillies', main='chilli', inset=None,
         hook='The heat in a sambar begins as a pod drying under an open sky.',
         body=['Ripe pods are picked by hand and spread out to dry, turned every afternoon so they colour evenly.',
               'Dried chillies are then sorted by colour, size and heat before they are packed.'],
         journey=[('Source', 'Chilli fields of the dry-belt districts'), ('Harvest', 'Ripe red pods picked by hand'), ('Process', 'Sun-dried and turned each afternoon'), ('Export', 'Sorted by colour and heat, then packed'), ('Table', 'The heat in sambar, rasam and pickles')]),
    dict(id='clove', type='clove nutmeg', bg='#0a3a2c', ink='light', land='wayanad', lot='05', where='Kerala highlands', word='Clove & nutmeg',
         title='Cloves, nutmeg and mace', main='nutmeg', inset='cloves',
         hook='Two spices that must be taken at exactly the right moment.',
         body=['Clove buds are picked just before they open, while still deep pink, and dried on mats until they turn a rich brown.',
               'Nutmeg fruit is gathered as it splits on the tree. The red mace is peeled away by hand, and the seed inside is dried slowly so its warmth holds.'],
         journey=[('Source', 'Clove and nutmeg trees on highland plantations'), ('Harvest', 'Buds before they open, fruit as it splits'), ('Process', 'Dried on mats; mace peeled by hand'), ('Export', 'Sorted, graded and packed'), ('Table', 'Warmth in masalas, desserts and drinks')]),
    dict(id='coffee', type='coffee', bg='#0a3a2c', ink='light', land='coffeeLand', lot='06', where='Wayanad, Kerala and the Nilgiris, Tamil Nadu', word='Coffee',
         title='Shade-grown coffee', main='coffee', inset='coffeeEstate',
         hook='Grown under the trees of the hills, picked only when the cherry is red.',
         body=['Coffee in the Western Ghats grows beneath shade trees, often beside pepper vines. Pickers go back to the same bushes again and again, choosing only the ripest cherries.',
               'After pulping and drying, the beans are graded and sent on to roasters.'],
         journey=[('Source', 'Shade-grown estates in the hills'), ('Harvest', 'Ripe cherries picked in repeated rounds'), ('Process', 'Pulped, dried and hulled'), ('Export', 'Graded green beans, packed for roasters'), ('Table', 'Filter coffee and the morning cup')]),
    dict(id='cashew', type='cashew', bg='#0a3a2c', ink='light', land='cashewFarm', lot='07', where='Kollam, Kerala and Cuddalore, Tamil Nadu', word='Cashew',
         title='Cashew kernels', main='cashewWork', inset='cashewApple',
         hook='A nut that passes through many careful hands before it reaches the bowl.',
         body=['Kollam has been a centre of cashew processing for generations. Raw nuts are roasted, shelled and graded by hand, and each kernel is checked for colour and size.',
               'On the Cuddalore coast, cashew trees grow in sandy soil, and the best kernels are sorted for export packs.'],
         journey=[('Source', 'Cashew orchards on the Kerala and Tamil Nadu coast'), ('Harvest', 'Nuts gathered from the fallen fruit'), ('Process', 'Roasted, shelled and graded by hand'), ('Export', 'Sorted by grade and vacuum packed'), ('Table', 'Snacks, kormas and festive sweets')]),
]

RANGE = [
    ('Black pepper', 'Wayanad and Idukki, Kerala'), ('Green cardamom', 'Idukki, Kerala and Theni, Tamil Nadu'),
    ('Cloves', 'Kerala highlands'), ('Nutmeg and mace', 'Kerala highlands'), ('Ginger', 'Central Kerala'),
    ('Turmeric', 'Erode, Tamil Nadu'), ('Red chillies', 'Tamil Nadu dry belt'), ('Coriander seed', 'Nilgiri and Anamalai hills'),
    ('Kokum', 'Malabar coast, Kerala'), ('Malabar tamarind (kudampuli)', 'Coastal and midland Kerala'),
    ('Coffee', 'Wayanad and the Nilgiris'), ('Cashew kernels', 'Kollam and Cuddalore'),
    ('Chettinad masala', 'Tamil Nadu'), ('Sambar and rasam powders', 'Tamil Nadu'),
]

def word_letters(w):
    out = []
    for i, ch in enumerate(w):
        if ch == ' ':
            out.append('<span class="sp"> </span>')
        else:
            out.append(f'<span style="--i:{i}">{escape(ch)}</span>')
    return ''.join(out)

def chapter(c):
    inset = f'<figure class="ch-inset">{img(c["inset"], cls="")}</figure>' if c['inset'] else ''
    steps = ''.join(f'<li><span class="st">{escape(a)}</span><span class="sd">{escape(b)}</span></li>' for a, b in c['journey'])
    body = ''.join(f'<p>{escape(p)}</p>' for p in c['body'])
    return f'''
  <section class="chapter ink-{c["ink"]}" id="{c["id"]}" data-scene="chapter" data-type="{c["type"]}" data-bg="{c["bg"]}" data-ink="{c["ink"]}" data-land="{c["land"]}" aria-labelledby="{c["id"]}-t">
    <div class="sticky">
      <div class="wrap ch">
        <p class="ch-word" aria-hidden="true" style="--len:{len(c["word"])}">{word_letters(c["word"])}</p>
        <div class="ch-grid">
          <div class="ch-media">
            <figure class="ch-photo">{img(c["main"])}</figure>
            {inset}
          </div>
          <div class="ch-text">
            <p class="ch-tag"><span class="lot">Lot {c["lot"]}</span>{escape(c["where"])}</p>
            <h2 id="{c["id"]}-t">{escape(c["title"])}</h2>
            <p class="ch-hook">{escape(c["hook"])}</p>
            <div class="ch-body">{body}</div>
            <ol class="journey" aria-label="Journey of {escape(c["title"].lower())}">{steps}</ol>
          </div>
        </div>
      </div>
    </div>
  </section>'''

INTRO = ('Every crop on this page has a journey. It starts on a hillside in Kerala or a field in Tamil Nadu, '
         'passes through the hands that pick, dry and grade it, and ends at your port. We carry it the whole way.')

def intro_words():
    return ' '.join(f'<span class="hl">{escape(w)}</span>' for w in INTRO.split(' '))

def land_layers():
    out = []
    for i, (k, (f, by, lic, alt)) in enumerate(LAND.items()):
        src = wm(f, 1920)
        attr = f'src="{src}"' if k == 'hills' else f'data-src="{src}"'
        out.append(f'<div class="land" data-key="{k}"><img {attr} alt="" decoding="async"></div>')
    return ''.join(out)

credits = []
for k, (f, by, lic, alt) in list(PHOTOS.items()) + list(LAND.items()):
    page = 'https://commons.wikimedia.org/wiki/File:' + quote(f.replace(' ', '_'))
    credits.append(f'<a href="{page}" rel="noopener" target="_blank">{escape(alt)}</a>: {escape(by)}, <a href="{LIC_URL[lic]}" rel="noopener" target="_blank">{lic}</a>')

html = f'''<!DOCTYPE html>
<html lang="en" data-ink="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Harvestio | Spice, Coffee & Cashew Exporters in Coimbatore, India</title>
<meta name="description" content="Harvestio is a spice, coffee and cashew exporter in Coimbatore, India. Black pepper, cardamom, Erode turmeric, red chillies, cloves, nutmeg and cashew from Kerala and Tamil Nadu, graded and packed to your specification.">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="https://harvestio.co.in/">
<meta property="og:site_name" content="Harvestio">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="Harvestio | Spice, coffee and cashew exporters from South India">
<meta property="og:description" content="Spices, coffee and cashew from Kerala and Tamil Nadu, sourced, graded and exported by Harvestio, Coimbatore.">
<meta property="og:url" content="https://harvestio.co.in/">
<meta property="og:type" content="website">
<meta property="og:image" content="https://harvestio.co.in/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Harvestio, spice, coffee and cashew exporters from Coimbatore, India">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Harvestio | Spice, coffee and cashew exporters from South India">
<meta name="twitter:description" content="Spices, coffee and cashew from Kerala and Tamil Nadu, sourced, graded and exported by Harvestio, Coimbatore.">
<meta name="twitter:image" content="https://harvestio.co.in/og-image.jpg">
<meta name="theme-color" content="#0F5C45">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="icon" href="/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://upload.wikimedia.org">
<link href="https://fonts.googleapis.com/css2?family=Yatra+One&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">
<script type="application/ld+json">
{{"@context": "https://schema.org", "@graph": [{{"@type": "Organization", "@id": "https://harvestio.co.in/#org", "name": "Harvestio", "alternateName": "Harvestio Exports", "url": "https://harvestio.co.in/", "logo": "https://harvestio.co.in/logo-512.png", "image": "https://harvestio.co.in/og-image.jpg", "email": "hello@example.com", "telephone": "+91 00000 00000", "description": "Spice, coffee and cashew sourcing and export company in Coimbatore, Tamil Nadu, India, working with growers in Kerala and Tamil Nadu.", "address": {{"@type": "PostalAddress", "addressLocality": "Coimbatore", "addressRegion": "Tamil Nadu", "addressCountry": "IN"}}, "areaServed": "Worldwide", "contactPoint": {{"@type": "ContactPoint", "contactType": "sales", "telephone": "+91 00000 00000", "email": "hello@example.com", "availableLanguage": ["English", "Tamil", "Hindi"]}}, "knowsAbout": ["Spice export", "Black pepper", "Cardamom", "Turmeric", "Red chillies", "Cloves", "Nutmeg", "Coffee", "Cashew kernels"]}}, {{"@type": "WebSite", "@id": "https://harvestio.co.in/#site", "url": "https://harvestio.co.in/", "name": "Harvestio", "publisher": {{"@id": "https://harvestio.co.in/#org"}}, "inLanguage": "en-IN"}}, {{"@type": "FAQPage", "mainEntity": [{{"@type": "Question", "name": "What does Harvestio export?", "acceptedAnswer": {{"@type": "Answer", "text": "Harvestio exports black pepper, green cardamom, cloves, nutmeg and mace, ginger, Erode turmeric, red chillies, coriander seed, kokum, Malabar tamarind, coffee, cashew kernels, Chettinad masala and sambar and rasam powders."}}}}, {{"@type": "Question", "name": "Where are Harvestio's spices, coffee and cashew sourced from?", "acceptedAnswer": {{"@type": "Answer", "text": "From growers and suppliers across Kerala and Tamil Nadu, including Wayanad, Idukki, Theni, Erode, the Nilgiris, Kollam and Cuddalore."}}}}, {{"@type": "Question", "name": "Can you grade and pack to our specification?", "acceptedAnswer": {{"@type": "Answer", "text": "Yes. Every lot is sorted and quality-checked against your requirements for size, colour and moisture, then packed and labelled for your destination."}}}}, {{"@type": "Question", "name": "Where is Harvestio based?", "acceptedAnswer": {{"@type": "Answer", "text": "Harvestio is based in Coimbatore, Tamil Nadu, India."}}}}, {{"@type": "Question", "name": "How do I get a quote from Harvestio?", "acceptedAnswer": {{"@type": "Answer", "text": "Send the product, grade, quantity and destination port through the enquiry form, by email to hello@example.com or on WhatsApp at +91 00000 00000. We reply the same working day."}}}}]}}]}}
</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div id="land" aria-hidden="true">{land_layers()}</div>
<div id="shade" aria-hidden="true"></div>
<canvas id="gl" aria-hidden="true"></canvas>

<header class="site-head">
  <div class="wrap nav">
    <a class="logo" href="#top" aria-label="Harvestio home"><span class="mark"><svg viewBox="0 0 1000 1000" aria-hidden="true"><rect width="1000" height="1000" rx="220" fill="#0F5C45"/><path d="M500 250C580 330 660 440 660 550C660 650 590 730 500 730C410 730 340 650 340 550C340 440 420 330 500 250Z" fill="#F8F5EE"/><rect x="493" y="310" width="14" height="390" fill="#0F5C45"/></svg></span><span class="lw">Harvest<b>io</b></span></a>
    <nav class="nav-links" aria-label="Main">
      <a href="#pepper">Our crops</a>
      <a href="#range">Full range</a>
      <a href="#export">How we export</a>
      <a href="#faq">FAQ</a>
      <a href="#contact" class="btn btn-small">Request a quote</a>
    </nav>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
  </div>
</header>

<main id="main">
  <section class="hero" id="top" data-scene="hero" data-bg="#062419" data-ink="light" data-land="hills">
    <div class="sticky">
      <div class="wrap hero-in">
        <p class="hero-kicker enter" style="--d:.1s">Kerala · Tamil Nadu · Coimbatore</p>
        <p class="wordmark" aria-hidden="true">{word_letters("Harvestio")}</p>
        <div class="hero-foot">
          <h1 class="enter" style="--d:.5s"><span class="vh">Harvestio: </span>Spice, coffee and cashew exporters from South India</h1>
          <div class="hero-cta enter" style="--d:.65s">
            <a class="btn" href="#contact">Request a quote</a>
            <a class="btn btn-ghost" href="#pepper">See our crops</a>
          </div>
        </div>
        <p class="scroll-cue enter" style="--d:.9s" aria-hidden="true">Scroll to follow the harvest</p>
      </div>
    </div>
  </section>

  <section class="intro" id="intro" data-scene="intro" data-bg="#062419" data-ink="light" data-land="munnar">
    <div class="sticky">
      <div class="wrap intro-in">
        <h2 class="intro-h">Our story</h2>
        <p class="intro-text">{intro_words()}</p>
      </div>
    </div>
  </section>
{''.join(chapter(c) for c in CHAPTERS)}

  <section class="range" id="range" data-scene="range" data-bg="#08301f" data-ink="light" data-land="teaHills" aria-labelledby="range-t">
    <div class="wrap">
      <div class="range-head">
        <h2 id="range-t">The full range</h2>
        <p>Whole, sorted and ground. Every product is graded and packed to the specification you send us.</p>
      </div>
      <ul class="range-list">
        {''.join(f'<li><span class="rn">{i+1:02d}</span><span class="rt">{escape(n)}</span><span class="ro">{escape(o)}</span></li>' for i, (n, o) in enumerate(RANGE))}
      </ul>
      <div class="faq" id="faq">
        <h2 id="faq-t">Questions buyers ask</h2>
        <details><summary>What does Harvestio export?</summary><p>Harvestio exports black pepper, green cardamom, cloves, nutmeg and mace, ginger, Erode turmeric, red chillies, coriander seed, kokum, Malabar tamarind, coffee, cashew kernels, Chettinad masala and sambar and rasam powders.</p></details>
        <details><summary>Where are Harvestio's spices, coffee and cashew sourced from?</summary><p>From growers and suppliers across Kerala and Tamil Nadu, including Wayanad, Idukki, Theni, Erode, the Nilgiris, Kollam and Cuddalore.</p></details>
        <details><summary>Can you grade and pack to our specification?</summary><p>Yes. Every lot is sorted and quality-checked against your requirements for size, colour and moisture, then packed and labelled for your destination.</p></details>
        <details><summary>Where is Harvestio based?</summary><p>Harvestio is based in Coimbatore, Tamil Nadu, India.</p></details>
        <details><summary>How do I get a quote from Harvestio?</summary><p>Send the product, grade, quantity and destination port through the enquiry form, by email to hello@example.com or on WhatsApp at +91 00000 00000. We reply the same working day.</p></details>
      </div>
    </div>
  </section>

  <section class="export" id="export" data-scene="export" data-bg="#0F5C45" data-ink="light" data-land="port" aria-labelledby="export-t">
    <div class="sticky">
      <div class="wrap ex">
        <div class="ex-text">
          <h2 id="export-t">From farm gate to your port</h2>
          <ol class="ex-steps">
            <li class="ex-step on"><span class="lot">Step 1</span><strong>Source</strong><span>Lots bought from vetted growers and suppliers across Kerala and Tamil Nadu.</span></li>
            <li class="ex-step"><span class="lot">Step 2</span><strong>Grade</strong><span>Sorted and quality-checked against your requirements for size, colour and moisture.</span></li>
            <li class="ex-step"><span class="lot">Step 3</span><strong>Pack</strong><span>Order details confirmed with you, then packed and labelled for the destination.</span></li>
            <li class="ex-step"><span class="lot">Step 4</span><strong>Ship</strong><span>Handled from our hands to your port, with checks along the way.</span></li>
          </ol>
        </div>
        <div class="ex-stage" aria-hidden="true"></div>
      </div>
    </div>
  </section>

  <section class="contact" id="contact" data-scene="contact" data-bg="#062419" data-ink="light" data-land="lake" aria-labelledby="contact-t">
    <div class="wrap contact-grid">
      <div>
        <h2 id="contact-t">Request a quote</h2>
        <p class="contact-intro">Tell us the product, grade, quantity and destination port. We reply the same working day.</p>
        <ul class="contact-list">
          <li><span class="lot">Email</span><a href="mailto:hello@example.com">hello@example.com</a></li>
          <li><span class="lot">Phone</span><a href="tel:+91 00000 00000">+91 00000 00000</a></li>
          <li><span class="lot">WhatsApp</span><a href="https://wa.me/910000000000" target="_blank" rel="noopener">Chat with us on WhatsApp</a></li>
          <li><span class="lot">Office</span><span>Coimbatore, Tamil Nadu, India</span></li>
        </ul>
      </div>
      <form name="enquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/?sent=1#contact" class="form">
        <input type="hidden" name="form-name" value="enquiry">
        <p hidden><label>Leave this empty <input name="bot-field"></label></p>
        <div class="row">
          <label>Name<input name="name" required autocomplete="name"></label>
          <label>Company<input name="company" autocomplete="organization"></label>
        </div>
        <div class="row">
          <label>Email<input type="email" name="email" required autocomplete="email"></label>
          <label>Country<input name="country" autocomplete="country-name"></label>
        </div>
        <label>Product
          <select name="product">
            {''.join(f'<option>{escape(n)}</option>' for n, _ in RANGE)}
            <option>Several products</option>
          </select>
        </label>
        <label>Requirement<textarea name="message" rows="4" placeholder="Grade, quantity, packing and destination port"></textarea></label>
        <button class="btn" type="submit">Send enquiry</button>
        <p class="form-note" id="form-note" aria-live="polite"></p>
      </form>
    </div>
  </section>
</main>

<footer class="site-foot" data-bg="#04170f" data-ink="light" data-land="lake">
  <div class="wrap">
    <div class="foot-row">
      <a class="logo" href="#top"><span class="mark"><svg viewBox="0 0 1000 1000" aria-hidden="true"><rect width="1000" height="1000" rx="220" fill="#0F5C45"/><path d="M500 250C580 330 660 440 660 550C660 650 590 730 500 730C410 730 340 650 340 550C340 440 420 330 500 250Z" fill="#F8F5EE"/><rect x="493" y="310" width="14" height="390" fill="#0F5C45"/></svg></span><span class="lw">Harvest<b>io</b></span></a>
      <span>Harvestio sources and exports spices, coffee and cashew from Kerala and Tamil Nadu · Coimbatore, Tamil Nadu, India</span>
      <span>© <span id="yr">2026</span> Harvestio</span>
    </div>
    <details class="credits"><summary>Photo credits</summary><p>{" · ".join(credits)}. Photos from Wikimedia Commons; the 3D crops are modelled in code.</p></details>
  </div>
</footer>

<script type="module" src="js/app.js"></script>
</body>
</html>
'''
open('index.html', 'w').write(html)
print('ok', len(html))
