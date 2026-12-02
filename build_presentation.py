#!/usr/bin/env python3
"""
STRUCT // Hyperlocal Construction Marketplace
Executive PowerPoint Generator
Creates an 18-slide, 16:9 widescreen professional engineering presentation deck.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

def create_deck():
    prs = Presentation()
    # 16:9 Widescreen dimensions
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Color Palette: Industrial Engineering & Structural Design
    BG_DARK = RGBColor(26, 26, 26)         # Deep Charcoal #1A1A1A
    BG_CARD = RGBColor(37, 37, 37)         # Slate Charcoal #252525
    BG_LIGHT = RGBColor(249, 248, 246)     # Warm Off-White #F9F8F6
    CARD_LIGHT = RGBColor(255, 255, 255)   # Pure White #FFFFFF
    BORDER_COLOR = RGBColor(226, 223, 216) # Cement #E2DFD8
    PRIMARY_UMBER = RGBColor(139, 90, 43)  # Raw Umber #8B5A2B
    PRIMARY_DARK = RGBColor(26, 26, 26)    # Charcoal
    ACCENT_GREEN = RGBColor(46, 125, 50)   # Safety Green #2E7D32
    ACCENT_BLUE = RGBColor(30, 64, 175)    # Engineering Blue #1E40AF
    TEXT_MUTED = RGBColor(90, 93, 97)      # Charcoal Muted #5A5D61
    TEXT_WHITE = RGBColor(255, 255, 255)
    TEXT_DARK = RGBColor(26, 26, 26)
    ACCENT_AMBER = RGBColor(198, 40, 40)   # Alert Stale #C62828

    blank_layout = prs.slide_layouts[6]

    def add_header(slide, title_text, category_text="STRUCT // CHHATTISGARH"):
        # Category Badge
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.35))
        tf_cat = cat_box.text_frame
        tf_cat.word_wrap = True
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.size = Pt(9.5)
        p_cat.font.bold = True
        p_cat.font.color.rgb = PRIMARY_UMBER

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.7), Inches(11.7), Inches(0.65))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(22)
        p_title.font.bold = True
        p_title.font.color.rgb = TEXT_DARK

        # Structural 1px Divider Line
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.4), Inches(11.733), Inches(0.02))
        line.fill.solid()
        line.fill.fore_color.rgb = BORDER_COLOR
        line.line.color.rgb = BORDER_COLOR

    def add_card(slide, left, top, width, height, bg_color=CARD_LIGHT, border_color=BORDER_COLOR):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        shape.fill.solid()
        shape.fill.fore_color.rgb = bg_color
        shape.line.color.rgb = border_color
        shape.line.width = Pt(1)
        return shape

    # =========================================================================
    # SLIDE 1: Title Slide (Dark Executive Theme)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    bg1 = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg1.fill.solid()
    bg1.fill.fore_color.rgb = BG_DARK
    bg1.line.color.rgb = BG_DARK

    tbox1 = s1.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(11.3), Inches(3.8))
    tf1 = tbox1.text_frame
    tf1.word_wrap = True

    p0 = tf1.paragraphs[0]
    p0.text = "CIVIL INFRASTRUCTURE & B2B PROCUREMENT PLATFORM"
    p0.font.size = Pt(11)
    p0.font.bold = True
    p0.font.color.rgb = PRIMARY_UMBER
    p0.space_after = Pt(12)

    p1 = tf1.add_paragraph()
    p1.text = "STRUCT // Chhattisgarh"
    p1.font.size = Pt(36)
    p1.font.bold = True
    p1.font.color.rgb = TEXT_WHITE
    p1.space_after = Pt(8)

    p2 = tf1.add_paragraph()
    p2.text = "Hyperlocal Construction Materials Exchange & Algorithmic Procurement Engine"
    p2.font.size = Pt(18)
    p2.font.color.rgb = RGBColor(210, 205, 195)
    p2.space_after = Pt(24)

    p3 = tf1.add_paragraph()
    p3.text = "System Architecture • Geospatial Slicing • Recommendation Algorithms • DFDs • Process Models • Judge Q&A"
    p3.font.size = Pt(12)
    p3.font.color.rgb = RGBColor(160, 160, 160)

    # Footer Metadata
    f_box = s1.shapes.add_textbox(Inches(1.0), Inches(6.2), Inches(11.3), Inches(0.5))
    f_tf = f_box.text_frame
    f_p = f_tf.paragraphs[0]
    f_p.text = "Industrial Corridors: Bhilai Steel City • Raipur Hub • Bilaspur • Korba • Raigarh | Standards: IS 456:2000 & CPWD"
    f_p.font.size = Pt(10)
    f_p.font.color.rgb = RGBColor(130, 130, 130)

    # =========================================================================
    # SLIDE 2: Problem Statement & Industrial Motivation
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_header(s2, "Industrial Problem Statement & Regional Procurement Friction", "01 // CONTEXT & NEED")

    add_card(s2, Inches(0.8), Inches(1.7), Inches(3.7), Inches(5.0))
    tb = s2.shapes.add_textbox(Inches(0.95), Inches(1.85), Inches(3.4), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "1. Heavy Brokerage & Opacity"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(10)
    bullets = [
        "Commodity price volatility: Steel (TMT), Cement, and Sand fluctuate daily without a centralized spot exchange.",
        "Unregulated middlemen impose a 12% - 18% price markup on independent contractors and home builders.",
        "Zero transparency on batch testing, grade authenticity (PPC vs OPC 53G), and mill certificates."
    ]
    for b in bullets:
        bp = tf.add_paragraph()
        bp.text = f"• {b}"
        bp.font.size = Pt(11); bp.font.color.rgb = TEXT_MUTED; bp.space_after = Pt(8)

    add_card(s2, Inches(4.8), Inches(1.7), Inches(3.7), Inches(5.0))
    tb = s2.shapes.add_textbox(Inches(4.95), Inches(1.85), Inches(3.4), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "2. Haulage & Deadweight Losses"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(10)
    bullets = [
        "Heavy bulk materials (Aggregate, Sand) incur massive transit costs per kilometer.",
        "Ordering from a yard only 15 km farther away increases total site procurement bill by up to ₹3,500 per truckload.",
        "Contractors lack real-time geospatial coordinate slicing to calculate actual haulage distance to their active plot."
    ]
    for b in bullets:
        bp = tf.add_paragraph()
        bp.text = f"• {b}"
        bp.font.size = Pt(11); bp.font.color.rgb = TEXT_MUTED; bp.space_after = Pt(8)

    add_card(s2, Inches(8.8), Inches(1.7), Inches(3.7), Inches(5.0))
    tb = s2.shapes.add_textbox(Inches(8.95), Inches(1.85), Inches(3.4), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "3. Estimation & Ordering Gap"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(10)
    bullets = [
        "Builders & plot owners don't know how much cement (bags) or steel (MT) they need for roof slabs or brickwork.",
        "Contractors make ad-hoc verbal estimates leading to 15% material waste or mid-pour construction delays.",
        "Lack of standardized RFQ (Request for Quotation) formats leads to communication breakdowns."
    ]
    for b in bullets:
        bp = tf.add_paragraph()
        bp.text = f"• {b}"
        bp.font.size = Pt(11); bp.font.color.rgb = TEXT_MUTED; bp.space_after = Pt(8)

    # =========================================================================
    # SLIDE 3: Proposed Solution & Core Value Proposition
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_header(s3, "Proposed Solution: Hyperlocal Procurement & Civil Estimation Engine", "02 // SYSTEM VALUE PROPOSITION")

    add_card(s3, Inches(0.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s3.shapes.add_textbox(Inches(1.0), Inches(1.9), Inches(5.3), Inches(4.5))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Platform Architecture Pillars"
    p.font.size = Pt(16); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(12)
    pillars = [
        ("Geospatial Proximity Slicing", "Evaluates buyer coordinates via HTML5 GPS or Chhattisgarh District Hubs against MongoDB 2dsphere spatial indices with Haversine distance bounding."),
        ("Daily Spot Verification Badge", "Suppliers synchronize live unit rates. Time-decay logic awards a green '[VERIFIED TODAY <24H]' badge or flags stale rates older than 24 hours."),
        ("Deterministic Civil Estimator", "Zero-hallucination mathematical engine implementing CPWD and IS 456:2000 structural thumb rules across Hindi, Hinglish, and English."),
        ("1-Click Direct RFQ Engine", "Pre-fills contractor Bill of Quantities (BOQ) directly into verified supplier inquiries with zero intermediary brokerage.")
    ]
    for title, desc in pillars:
        bp = tf.add_paragraph()
        bp.text = f"• {title}: "
        bp.font.bold = True; bp.font.size = Pt(11); bp.font.color.rgb = PRIMARY_DARK
        run = bp.add_run()
        run.text = desc
        run.font.bold = False; run.font.size = Pt(10.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(8)

    # Right side: Operational Impact Metrics
    add_card(s3, Inches(6.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s3.shapes.add_textbox(Inches(7.0), Inches(1.9), Inches(5.3), Inches(4.5))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Quantitative Impact & Target Metrics"
    p.font.size = Pt(16); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(14)
    metrics = [
        ("0% Middleman Brokerage", "Direct yard-to-contractor procurement eliminates commission markups."),
        ("15% - 22% Freight Savings", "Radius-bounded haulage minimizes heavy truck diesel expenditures."),
        ("< 24 Hour Rate Freshness", "Strict timestamp telemetry ensures contractors never negotiate with obsolete mandi prices."),
        ("100% Deterministic Compliance", "Calculations adhere strictly to Bureau of Indian Standards (IS 456) without arbitrary generative AI hallucination."),
        ("3-Language Central Indian Matrix", "English, हिन्दी (Hindi), and Hinglish (Saria, Reti, Gitti, Brass) for on-site grassroots accessibility.")
    ]
    for metric, explanation in metrics:
        bp = tf.add_paragraph()
        bp.text = f"✓ {metric}: "
        bp.font.bold = True; bp.font.size = Pt(11); bp.font.color.rgb = ACCENT_GREEN
        run = bp.add_run()
        run.text = explanation
        run.font.bold = False; run.font.size = Pt(10.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(9)

    # =========================================================================
    # SLIDE 4: Software Process Model: Evolutionary Prototyping vs Waterfall
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_header(s4, "Software Engineering Process Model: Evolutionary Prototyping", "03 // SDLC METHODOLOGY")

    add_card(s4, Inches(0.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s4.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Why Classical Waterfall Failed for this Domain"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = ACCENT_AMBER; p.space_after = Pt(10)
    wf_flaws = [
        ("Premature Requirements Freezing", "Waterfall mandates locking specifications upfront. However, civil trading units in Chhattisgarh vary widely (Brass, Truckload, MT, Bags)."),
        ("Delayed User Validation", "Contractors and yard owners cannot validate complex procurement UX from 100-page SRS specification documents."),
        ("Rigid Change Inflexibility", "Real-world site testing revealed essential needs (e.g., GPS permission denials required district fallback, local Hindi terms for Saria/Gitti) that Waterfall cannot accommodate late in cycle."),
        ("High Integration Risk", "Testing only at the end causes late detection of spatial indexing bottlenecks or concurrency collisions during bulk price updates.")
    ]
    for h, desc in wf_flaws:
        bp = tf.add_paragraph()
        bp.text = f"✗ {h}: "
        bp.font.bold = True; bp.font.size = Pt(10.5); bp.font.color.rgb = PRIMARY_DARK
        run = bp.add_run(); run.text = desc; run.font.bold = False; run.font.size = Pt(10); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(7)

    add_card(s4, Inches(6.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s4.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Adopted Model: Evolutionary Prototyping / Agile"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = ACCENT_GREEN; p.space_after = Pt(10)
    proto_steps = [
        ("Sprint 1 (Basic Operational Prototype)", "Deployed core Express/React foundation, seeded database with Bhilai, Raipur, and Bilaspur yards, tested basic rate lists."),
        ("Sprint 2 (Spatial Telemetry & Radius Engine)", "Added HTML5 Geolocation, Haversine spherical math, and district manual fallbacks after observing field GPS dropouts."),
        ("Sprint 3 (Supplier Portal & Overwrite Engine)", "Created bulk synchronization table allowing yard owners to update daily prices with verified timestamps in <30 seconds."),
        ("Sprint 4 (Multilingual Civil Estimator Chatbot)", "Engineered IS 456:2000 civil thumb rule engine across English, Hindi, and Hinglish with 1-click RFQ dispatch integration.")
    ]
    for h, desc in proto_steps:
        bp = tf.add_paragraph()
        bp.text = f"✓ {h}: "
        bp.font.bold = True; bp.font.size = Pt(10.5); bp.font.color.rgb = PRIMARY_DARK
        run = bp.add_run(); run.text = desc; run.font.bold = False; run.font.size = Pt(10); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(7)

    # =========================================================================
    # SLIDE 5: Process Model Comparison Matrix (Table Slide)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_header(s5, "Software Engineering Process Models: Comprehensive Evaluation", "04 // PROCESS SELECTION MATRIX")

    # Add Table
    rows = 6; cols = 5
    table_shape = s5.shapes.add_table(rows, cols, Inches(0.8), Inches(1.8), Inches(11.733), Inches(4.7))
    table = table_shape.table
    table.columns[0].width = Inches(2.2)
    table.columns[1].width = Inches(2.4)
    table.columns[2].width = Inches(2.5)
    table.columns[3].width = Inches(2.3)
    table.columns[4].width = Inches(2.333)

    headers = ["Criterion / Dimension", "Waterfall Model", "Evolutionary Prototyping (Adopted)", "Spiral Model", "V-Model (Verification)"]
    for c_idx, h in enumerate(headers):
        cell = table.cell(0, c_idx)
        cell.text = h
        cell.fill.solid()
        cell.fill.fore_color.rgb = PRIMARY_DARK
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(10.5); p.font.bold = True; p.font.color.rgb = TEXT_WHITE
            p.alignment = PP_ALIGN.CENTER

    data = [
        ["Requirement Stability", "Must be fixed upfront", "Accommodates dynamic site feedback", "Evolves with risk cycles", "Strictly pre-defined upfront"],
        ["User Involvement", "Low (Only at start & finish)", "High & continuous across sprints", "High at milestone reviews", "Low (Only during UAT phase)"],
        ["Working Software Delivery", "Late in life cycle (Phase 5)", "Early (Sprint 1 working prototype)", "At end of each loop", "Only at project conclusion"],
        ["Risk Handling", "Poor (Risks discovered late)", "Excellent (Iterative empirical testing)", "Superb (Heavy risk analysis)", "Moderate (Focuses on QA/tests)"],
        ["Suitability for STRUCT", "Unsuitable (Dynamic Mandi/Geo UX)", "Ideal Choice (Rapid iterative builds)", "Overkill (High management overhead)", "Suboptimal (Slow iteration velocity)"]
    ]

    for r_idx, row in enumerate(data, start=1):
        for c_idx, val in enumerate(row):
            cell = table.cell(r_idx, c_idx)
            cell.text = val
            cell.fill.solid()
            if c_idx == 2:
                cell.fill.fore_color.rgb = RGBColor(245, 243, 238) # Light Umber Tint for our choice
            else:
                cell.fill.fore_color.rgb = CARD_LIGHT if r_idx % 2 == 1 else RGBColor(249, 248, 246)
            for p in cell.text_frame.paragraphs:
                p.font.size = Pt(10)
                if c_idx == 0:
                    p.font.bold = True; p.font.color.rgb = PRIMARY_DARK
                elif c_idx == 2:
                    p.font.bold = True; p.font.color.rgb = PRIMARY_UMBER
                else:
                    p.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 6: DFD Level 0 - Context Level Diagram
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_header(s6, "Data Flow Diagram: Level 0 (System Context Architecture)", "05 // DATA FLOW DIAGRAMS")

    add_card(s6, Inches(0.8), Inches(1.7), Inches(11.733), Inches(5.1))
    tb = s6.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(11.3), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "DFD Level 0: External Entities & Information Flow Boundary"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(12)

    entities = [
        ("Contractor / Site Engineer (Buyer Entity)", [
            "Input -> GPS Coordinates / District Selection, Material Category Filter, Max Search Radius (km), Plot Dimensions (sq.ft).",
            "Output <- Geospatial Supplier Rankings, Live Rate Ledger, Timestamp Badges, Calculated Bill of Quantities (BOQ), RFQ Dispatches."
        ]),
        ("Central System [STRUCT // Chhattisgarh Core Platform (0.0)]", [
            "Coordinates Ingestion, Haversine Geospatial Slicing, Compound Index Scans, IS 456 Thumb Rule Computation, Verification Badge Time-decay, Atomic Rate Overwriting."
        ]),
        ("Yard Owner / Manufacturer (Supplier Entity)", [
            "Input -> Yard Credentials, Store Geolocation [Lng, Lat], Operational Perimeter (km), Daily Unit Prices (₹), Stock Status, Flash Deals.",
            "Output <- Direct Buyer RFQ Inquiries with Site Address, Contact Number, Required Quantities, and Material Specs."
        ]),
        ("Hardware / External Telemetry (GPS Satellite / HTML5 Sensor)", [
            "Input -> Device Location Handshake [Lat, Lng, Accuracy Radius in Meters].",
            "Output <- High-precision WGS84 Geodetic Coordinates or District Fallback Matrix."
        ])
    ]

    for ent_title, flows in entities:
        bp = tf.add_paragraph()
        bp.text = f"■ {ent_title}:"
        bp.font.bold = True; bp.font.size = Pt(11); bp.font.color.rgb = PRIMARY_UMBER; bp.space_after = Pt(3)
        for fl in flows:
            p_sub = tf.add_paragraph()
            p_sub.text = f"   • {fl}"
            p_sub.font.size = Pt(10); p_sub.font.color.rgb = TEXT_MUTED; p_sub.space_after = Pt(4)

    # =========================================================================
    # SLIDE 7: DFD Level 1 - Major Subsystems
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_header(s7, "Data Flow Diagram: Level 1 (Major Subsystem Transformations)", "06 // SYSTEM FUNCTIONAL DECOMPOSITION")

    # 4 Cards for 4 Subsystems
    subsystems = [
        ("Process 1.0: Geolocation & Coordinate Slicing", [
            "Reads browser navigator.geolocation coordinates (WGS84).",
            "Falls back to Chhattisgarh Hub dictionary (Bhilai, Raipur, Bilaspur) on permission block.",
            "Normalizes coordinates into GeoJSON Point [Longitude, Latitude] for spatial index compatibility."
        ]),
        ("Process 2.0: Civil Material Estimator Engine", [
            "Accepts construction type (Full House, Slab, Brickwork, Plaster) and plot dimensions.",
            "Executes deterministic IS 456:2000 / CPWD formula transformations.",
            "Generates BOQ: Bags of Cement, MT of Saria, Brass/cu.ft of Sand & Gitti, Bricks."
        ]),
        ("Process 3.0: Geospatial Discovery & Scoring Engine", [
            "Executes MongoDB 2dsphere index lookup with bounding distance filters.",
            "Calculates Haversine spherical transit distance to active construction site.",
            "Applies multi-factor recommendation sort (Distance, Price, Rating, Flash Deal)."
        ]),
        ("Process 4.0: RFQ Dispatch & Rate Synchronization", [
            "Routes site quote inquiries with validated Indian mobile numbers to supplier desk.",
            "Suppliers execute atomic batch price overwrites across their catalog.",
            "Computes timestamp verification badge: [VERIFIED <24H] vs [STALE - RE-CONFIRM]."
        ])
    ]

    coords = [
        (Inches(0.8), Inches(1.7), Inches(5.7), Inches(2.4)),
        (Inches(6.8), Inches(1.7), Inches(5.7), Inches(2.4)),
        (Inches(0.8), Inches(4.3), Inches(5.7), Inches(2.4)),
        (Inches(6.8), Inches(4.3), Inches(5.7), Inches(2.4))
    ]

    for idx, (title, steps) in enumerate(subsystems):
        x, y, w, h = coords[idx]
        add_card(s7, x, y, w, h)
        tb = s7.shapes.add_textbox(x + Inches(0.15), y + Inches(0.15), w - Inches(0.3), h - Inches(0.3))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(6)
        for s in steps:
            bp = tf.add_paragraph()
            bp.text = f"• {s}"
            bp.font.size = Pt(9.5); bp.font.color.rgb = TEXT_MUTED; bp.space_after = Pt(4)

    # =========================================================================
    # SLIDE 8: DFD Level 2 - Core Workflows (Discovery & RFQ)
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_header(s8, "Data Flow Diagram: Level 2 (Subsystem 3.0 & 4.0 Deep Dive)", "07 // LOW-LEVEL PROCESS LOGIC")

    add_card(s8, Inches(0.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s8.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Subsystem 3.0: Detailed Discovery & Slicing Flow"
    p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)
    flow3 = [
        ("3.1 Ingestion & Sanitization", "Controller extracts lat, lng, radius, material, and sort parameters. Express sanitizer strips NoSQL injection characters ($ and .)."),
        ("3.2 GeoJSON Point Matching", "Queries 'Owners' collection. Validates longitude (-180 to 180) and latitude (-90 to 90)."),
        ("3.3 Compound Inventory Join", "Retrieves active materials for candidate owners matching materialType filter using compound index (ownerId + materialType)."),
        ("3.4 Haversine Distance Slicing", "Evaluates distance: If distanceKm > max(searchRadiusKm, operationalRadiusKm) -> discard."),
        ("3.5 Time-Decay Badging", "Inspects max(lastUpdatedTimestamp) for supplier items. Returns badge status string and daysAgo integer.")
    ]
    for step, desc in flow3:
        bp = tf.add_paragraph()
        bp.text = f"▶ {step}: "
        bp.font.bold = True; bp.font.size = Pt(10); bp.font.color.rgb = PRIMARY_UMBER
        run = bp.add_run(); run.text = desc; run.font.bold = False; run.font.size = Pt(9.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(5)

    add_card(s8, Inches(6.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s8.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Subsystem 4.0: RFQ Engine & Lead Routing Flow"
    p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)
    flow4 = [
        ("4.1 Estimator / Marketplace Handshake", "User clicks 'Dispatch Quote Request' from BOQ card or supplier listing. Transfers materialType and unit quantity into RfqModal."),
        ("4.2 Zod Phone Validation", "Checks input with validatePhone(): Rejects dummy sequences (e.g. 55555555, 1234567890) and enforces Indian 10-digit mobile standards (starting 6, 7, 8, or 9)."),
        ("4.3 Payload Serialization", "Constructs RFQ payload: Contractor Name, Verified Mobile, Physical Site Address, Target Material, Quantity, and Delivery Specs."),
        ("4.4 Lead Dispatch & Telephony Route", "Generates direct reference ID (#RFQ-XXXXXX), alerts supplier dashboard, and prepares pre-formatted direct WhatsApp / Phone call link.")
    ]
    for step, desc in flow4:
        bp = tf.add_paragraph()
        bp.text = f"▶ {step}: "
        bp.font.bold = True; bp.font.size = Pt(10); bp.font.color.rgb = ACCENT_BLUE
        run = bp.add_run(); run.text = desc; run.font.bold = False; run.font.size = Pt(9.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(5)

    # =========================================================================
    # SLIDE 9: Geospatial Indexing & Haversine Distance Slicing Algorithm
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    add_header(s9, "Algorithm 1: Geospatial Indexing & Haversine Slicing", "08 // MATHEMATICAL FOUNDATIONS")

    add_card(s9, Inches(0.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s9.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "The Great-Circle Haversine Formulation"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)

    math_desc = [
        ("Spherical Surface Geometry", "Calculates great-circle distance between two points on a spherical Earth (mean radius R = 6,371 km)."),
        ("Angular Delta Formulation", "Δϕ = (lat2 - lat1) · π/180\nΔλ = (lng2 - lng1) · π/180"),
        ("Square of Half-Chord Length (a)", "a = sin²(Δϕ/2) + cos(ϕ1) · cos(ϕ2) · sin²(Δλ/2)"),
        ("Angular Distance (c) & Final Distance", "c = 2 · atan2(√a, √(1-a))\nDistance (km) = R · c"),
        ("Rounding Precision", "Rounded to 2 decimal places to provide clean, legible site delivery metrics.")
    ]
    for title, eq in math_desc:
        bp = tf.add_paragraph()
        bp.text = f"• {title}: "
        bp.font.bold = True; bp.font.size = Pt(10.5); bp.font.color.rgb = PRIMARY_DARK
        run = bp.add_run(); run.text = eq; run.font.bold = False; run.font.size = Pt(10); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(6)

    add_card(s9, Inches(6.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s9.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "MongoDB 2dsphere Indexing & Complexity"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)

    geo_tech = [
        ("S2 Spherical Projection", "MongoDB's 2dsphere index maps spherical coordinates onto a hierarchical space-filling Hilbert curve (S2 Cells), discretizing Earth into 30 sub-levels."),
        ("Time Complexity Optimization", "Reduces spatial query lookup from O(N) full-table linear scan down to O(log N) B-Tree cell traversal."),
        ("GeoJSON Point Schema", "Stored as: { type: 'Point', coordinates: [lng, lat] }. Note: Longitude must precede latitude according to GeoJSON specification."),
        ("Operational Bounding Logic", "A supplier is retained if: distanceKm ≤ max(searchRadiusKm, owner.operationalRadiusKm). Prevents rural buyers from losing long-range fleet suppliers.")
    ]
    for title, desc in geo_tech:
        bp = tf.add_paragraph()
        bp.text = f"■ {title}: "
        bp.font.bold = True; bp.font.size = Pt(10.5); bp.font.color.rgb = PRIMARY_UMBER
        run = bp.add_run(); run.text = desc; run.font.bold = False; run.font.size = Pt(10); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(6)

    # =========================================================================
    # SLIDE 10: Multi-Factor Recommendation & Ranking Engine
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    add_header(s10, "Algorithm 2: Multi-Factor Vendor Recommendation Engine", "09 // RANKING & SORTING VECTORS")

    add_card(s10, Inches(0.8), Inches(1.7), Inches(11.733), Inches(5.1))
    tb = s10.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(11.3), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Dynamic Multi-Vector Ranking Architecture"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(10)

    vectors = [
        ("1. Proximity Vector (Default Sort: 'distance_asc')", "Primary optimization for heavy freight economics. Sorts suppliers strictly by Haversine distance: vendorA.distanceKm - vendorB.distanceKm. Cuts truck diesel deadhead mileage."),
        ("2. Economic Unit Cost Vector (Sort: 'price_asc')", "Computes min(inventory.unitPrice) for each yard matching the selected commodity category. Sorts: (lowestPriceA ?? 999999) - (lowestPriceB ?? 999999). Gives budget visibility."),
        ("3. Cumulative Moving Average Rating Vector (Sort: 'rating_desc')", "Weighted moving average calculation on rating submission: R_new = (R_curr · N_curr + Score_new) / (N_curr + 1). Sorts by star rating descending; uses review count N as secondary tie-breaker."),
        ("4. Promotional Liquidation Boosting Vector (Sort: 'flash_deals')", "Boolean boost partition flag: HasFlashDeal = inventory.some(item => item.flashDeal.active). Prioritizes yards running active mill discounts (-5% to -15% OFF) above standard inventory, sub-sorted by proximity.")
    ]
    for v_title, v_desc in vectors:
        bp = tf.add_paragraph()
        bp.text = f"▶ {v_title}:"
        bp.font.bold = True; bp.font.size = Pt(11); bp.font.color.rgb = PRIMARY_DARK; bp.space_after = Pt(2)
        p_sub = tf.add_paragraph()
        p_sub.text = v_desc
        p_sub.font.size = Pt(10); p_sub.font.color.rgb = TEXT_MUTED; p_sub.space_after = Pt(8)

    # =========================================================================
    # SLIDE 11: Real-Time Timestamp Verification & Rate Decay Engine
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    add_header(s11, "Algorithm 3: Real-Time Rate Verification & Decay Logic", "10 // TIME-DECAY TELEMETRY")

    add_card(s11, Inches(0.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s11.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Mathematical Time-Decay Model"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(10)

    time_logic = [
        ("Delta Time Extraction (Δt)", "Δt = (Current_Time - Last_Updated_Timestamp) / (1000 · 60 · 60) hours."),
        ("24-Hour Freshness Threshold", "If Δt < 24.0 hours:\n-> State: VERIFIED_TODAY\n-> Visual: Safety Emerald Green Badge\n-> Label: 'Verified Today at [HH:MM AM/PM]'"),
        ("Stale Rate Flagging", "If Δt ≥ 24.0 hours:\n-> State: STALE_RATES\n-> Visual: Amber/Red Warning Badge\n-> Label: 'Updated [X] days ago'"),
        ("Null / Unsynchronized Fallback", "If Last_Updated_Timestamp is null:\n-> Label: 'Rates unverified' (daysAgo: 99).")
    ]
    for t_step, t_desc in time_logic:
        bp = tf.add_paragraph()
        bp.text = f"• {t_step}: "
        bp.font.bold = True; bp.font.size = Pt(10.5); bp.font.color.rgb = PRIMARY_DARK
        run = bp.add_run(); run.text = t_desc; run.font.bold = False; run.font.size = Pt(10); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(6)

    add_card(s11, Inches(6.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s11.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Business Justification & Market Dynamics"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(10)

    market_dynamics = [
        ("Steel Price Volatility", "Secondary TMT billets from Raipur and Raigarh re-rolling mills fluctuate daily based on scrap prices and power tariffs."),
        ("Eliminating Disputed Quotes", "Contractors frequently complain of reaching yards only to be told prices increased yesterday. The green badge creates trust."),
        ("Supplier Incentive Gamification", "Yards with stale badges drop in contractor buyer preference, incentivizing owners to use the 1-click 'Bulk Synchronize' button daily."),
        ("Audit Trail Persistence", "Every price overwrite updates lastUpdatedTimestamp in MongoDB with millisecond UTC accuracy.")
    ]
    for t_step, t_desc in market_dynamics:
        bp = tf.add_paragraph()
        bp.text = f"■ {t_step}: "
        bp.font.bold = True; bp.font.size = Pt(10.5); bp.font.color.rgb = PRIMARY_UMBER
        run = bp.add_run(); run.text = t_desc; run.font.bold = False; run.font.size = Pt(10); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(6)

    # =========================================================================
    # SLIDE 12: IS 456 Civil Engineering Material Estimator Algorithm
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    add_header(s12, "Algorithm 4: IS 456:2000 & CPWD Civil Estimation Mathematical Engine", "11 // CIVIL ESTIMATION ENGINE")

    # Table of coefficients
    rows = 7; cols = 6
    table_shape = s12.shapes.add_table(rows, cols, Inches(0.8), Inches(1.7), Inches(11.733), Inches(5.0))
    tbl = table_shape.table
    tbl.columns[0].width = Inches(2.6)
    tbl.columns[1].width = Inches(1.8)
    tbl.columns[2].width = Inches(1.8)
    tbl.columns[3].width = Inches(1.8)
    tbl.columns[4].width = Inches(1.8)
    tbl.columns[5].width = Inches(1.933)

    c_headers = ["Construction Work Type", "Cement (Bags/sq.ft)", "Steel TMT (kg/sq.ft)", "Sand (cu.ft/sq.ft)", "Aggregate (cu.ft/sq.ft)", "Bricks (pcs/sq.ft)"]
    for c_idx, h in enumerate(c_headers):
        cell = tbl.cell(0, c_idx)
        cell.text = h
        cell.fill.solid()
        cell.fill.fore_color.rgb = PRIMARY_DARK
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(9.5); p.font.bold = True; p.font.color.rgb = TEXT_WHITE
            p.alignment = PP_ALIGN.CENTER

    c_data = [
        ["Full Residential House (RCC + Walls + Plaster)", "0.42 bags (~21 kg)", "3.80 kg (Fe-550D)", "1.90 cu.ft (~0.019 Brass)", "1.35 cu.ft (~0.0135 Brass)", "19 pieces (outer+inner)"],
        ["RCC Roof Slab Casting (Chhat - M20 Grade 5\")", "0.18 bags (~9 kg)", "1.85 kg (Slab+Beams)", "0.46 cu.ft", "0.76 cu.ft (10/20mm mix)", "0 pieces"],
        ["9\" External Load-Bearing Brick Masonry (1:6)", "0.052 bags", "0.00 kg", "0.26 cu.ft", "0.00 cu.ft", "18 pieces (Double brick)"],
        ["4.5\" Internal Partition Brick Wall (1:6)", "0.026 bags", "0.00 kg", "0.13 cu.ft", "0.00 cu.ft", "9 pieces (Single brick)"],
        ["12mm Internal Smooth Cement Plaster (1:6)", "0.035 bags", "0.00 kg", "0.15 cu.ft", "0.00 cu.ft", "0 pieces"],
        ["18mm External Waterproof Cement Plaster (1:4)", "0.055 bags", "0.00 kg", "0.22 cu.ft", "0.00 cu.ft", "0 pieces"]
    ]

    for r_idx, row in enumerate(c_data, start=1):
        for c_idx, val in enumerate(row):
            cell = tbl.cell(r_idx, c_idx)
            cell.text = val
            cell.fill.solid()
            cell.fill.fore_color.rgb = CARD_LIGHT if r_idx % 2 == 1 else RGBColor(248, 246, 242)
            for p in cell.text_frame.paragraphs:
                p.font.size = Pt(9.5)
                if c_idx == 0:
                    p.font.bold = True; p.font.color.rgb = PRIMARY_DARK
                else:
                    p.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 13: Database Schema & Compound Indexing Strategy
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    add_header(s13, "Data Architecture: Database Schema & Compound Indexing Strategy", "12 // PERSISTENCE & INDEXES")

    add_card(s13, Inches(0.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s13.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "1. Owners Collection Schema"
    p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)
    schema1 = [
        ("storeName, contactPerson, email", "String, required, indexed unique email for authentication."),
        ("password", "String, hashed via Bcrypt (salt rounds: 10), excluded from projections ({ select: false })."),
        ("physicalAddress, city, pincode", "Normalized location data with district string indexing."),
        ("operationalRadiusKm", "Number, defaults to 35 km (bounded 1 to 200 km)."),
        ("rating & reviewCount", "Numeric accumulators updated via atomic moving average calculation."),
        ("location: GeoJSON Point", "{ type: 'Point', coordinates: [lng, lat] }."),
        ("SPATIAL INDEX", "ownerSchema.index({ location: '2dsphere' }) -> Essential for spherical geo-queries.")
    ]
    for k, v in schema1:
        bp = tf.add_paragraph()
        bp.text = f"• {k}: "
        bp.font.bold = True; bp.font.size = Pt(9.5); bp.font.color.rgb = PRIMARY_DARK
        run = bp.add_run(); run.text = v; run.font.bold = False; run.font.size = Pt(9.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(4)

    add_card(s13, Inches(6.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s13.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "2. Inventory Collection Schema & Compound Indexes"
    p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)
    schema2 = [
        ("ownerId", "ObjectId reference to Owners collection. Fast foreign-key lookups."),
        ("materialType", "Enum: ['Cement', 'Steel/Saria', 'Bricks', 'Sand', 'Aggregate']."),
        ("brand & spec", "Descriptions (e.g. UltraTech PPC, Tata Tiscon Fe-550D, Mahanadi Sand)."),
        ("unitPrice & unit", "Number (₹) and Unit string ('Bag (50kg)', 'MT', 'Brass', 'Piece')."),
        ("stockStatus", "Enum: ['In Stock', 'Limited Stock', 'Out of Stock', 'Bulk Available']."),
        ("flashDeal", "Sub-document: { active: Boolean, discountPercent: Number, bannerText: String }."),
        ("lastUpdatedTimestamp", "Date field updated on every rate synchronization."),
        ("COMPOUND INDEX", "inventorySchema.index({ ownerId: 1, materialType: 1 }) -> Prevents full-collection scans when retrieving vendor inventories.")
    ]
    for k, v in schema2:
        bp = tf.add_paragraph()
        bp.text = f"• {k}: "
        bp.font.bold = True; bp.font.size = Pt(9.5); bp.font.color.rgb = PRIMARY_UMBER
        run = bp.add_run(); run.text = v; run.font.bold = False; run.font.size = Pt(9.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(4)

    # =========================================================================
    # SLIDE 14: Security, Resilience & NoSQL Injection Defense
    # =========================================================================
    s14 = prs.slides.add_slide(blank_layout)
    add_header(s14, "Security Engineering, Resiliency & Hybrid Cloud Resilience", "13 // SECURITY & RELIABILITY")

    add_card(s14, Inches(0.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s14.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Multi-Layered Security & Injection Defense"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)
    sec_points = [
        ("NoSQL Injection Sanitization", "Recursive custom middleware sanitizes req.body, req.query, and req.params by stripping Mongo operator keys ($gt, $ne, $where) and dot notation (.) to eliminate unauthenticated data leaks."),
        ("Multi-Tiered Rate Limiting", "Express rate-limiters: General API (120 req/min), Auth endpoints (20 req/15 min to prevent password brute-forcing), Price update engine (60 req/5 min)."),
        ("Strict Input Contract Validation (Zod)", "Enforces data typing for phone numbers, numeric limits on unit prices (rejects negative numbers), and string sanitization on store names."),
        ("Cryptographic Password Hashing", "Bcrypt with 10 salt rounds executed via pre-save Mongoose hook. Never stores plain text.")
    ]
    for k, v in sec_points:
        bp = tf.add_paragraph()
        bp.text = f"🛡️ {k}: "
        bp.font.bold = True; bp.font.size = Pt(10); bp.font.color.rgb = PRIMARY_DARK
        run = bp.add_run(); run.text = v; run.font.bold = False; run.font.size = Pt(9.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(6)

    add_card(s14, Inches(6.8), Inches(1.7), Inches(5.7), Inches(5.0))
    tb = s14.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.6))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "In-Memory Hybrid Resilience Architecture"
    p.font.size = Pt(15); p.font.bold = True; p.font.color.rgb = PRIMARY_DARK; p.space_after = Pt(8)
    res_points = [
        ("Zero-Downtime Fallback", "If MongoDB Atlas connection fails or encounters network partitioning during judging, server dynamically boots MongoMemoryServer locally."),
        ("Automated Seeding Pipeline", "On fallback initialization, seedDatabase() auto-populates authentic Chhattisgarh depots (Bhilai Steel, Raipur UltraTech, Bilaspur Sand, Korba Fly-Ash) with 25+ real materials."),
        ("Transient Telemetry Storage", "User GPS coordinates are maintained exclusively in React context state; no permanent tracking logs of buyer personal coordinates are stored in the database."),
        ("Helmet HTTP Security Headers", "Enforces secure headers, Cross-Origin protections, and frameset clickjacking prevention.")
    ]
    for k, v in res_points:
        bp = tf.add_paragraph()
        bp.text = f"⚡ {k}: "
        bp.font.bold = True; bp.font.size = Pt(10); bp.font.color.rgb = ACCENT_GREEN
        run = bp.add_run(); run.text = v; run.font.bold = False; run.font.size = Pt(9.5); run.font.color.rgb = TEXT_MUTED
        bp.space_after = Pt(6)

    # =========================================================================
    # SLIDE 15: Technical Judge Q&A Defense (Category: Process Models)
    # =========================================================================
    s15 = prs.slides.add_slide(blank_layout)
    add_header(s15, "Judges Q&A Defense: Software Engineering Process Models", "14 // TECHNICAL DEFENSE")

    add_card(s15, Inches(0.8), Inches(1.7), Inches(11.733), Inches(5.1))
    tb = s15.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(11.3), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True

    qa_p = [
        ("Judge Q1: Why did you not choose the standard Waterfall model for this project?",
         "Answer: Waterfall requires locking all functional requirements upfront. In civil procurement, field testing revealed that local traders do not use cubic meters; they use 'Brass' (100 cu.ft) and truckloads. Furthermore, users frequently blocked browser GPS, which demanded immediate prototyping of district fallback corridors. Under Waterfall, discovering these issues in late testing would require restarting the entire lifecycle at massive cost.",
         "Defense Tip: State that Evolutionary Prototyping allowed deploying working prototypes in 4 distinct sprints with zero throwaway code."),

        ("Judge Q2: How did Evolutionary Prototyping prevent the classic 'Spaghetti Code' risk of prototypes?",
         "Answer: We separated architectural concerns into strict layers: UI Components (React), Gateway/Security Middleware (Express/Helmet/Sanitizer), Controllers (Haversine & Sorting), and Models (Mongoose with strict Schemas). Every prototype increment built upon validated database schemas rather than throwaway mockups.",
         "Defense Tip: Emphasize that all Zod input validation schemas and Mongoose models remained type-strict across all sprints."),

        ("Judge Q3: Why not use the Spiral Model instead?",
         "Answer: The Spiral Model is designed for multi-million-dollar aerospace or defense projects with massive budget risks requiring formal risk assessment cycles at every spiral loop. For a web-based B2B procurement MVP, Spiral introduces unnecessary documentation overhead and slows iteration velocity without adding technical value.",
         "Defense Tip: Conclude that Agile Prototyping provided the optimum balance of rapid iteration and production engineering quality.")
    ]

    for q, a, t_tip in qa_p:
        p_q = tf.add_paragraph(); p_q.text = q; p_q.font.bold = True; p_q.font.size = Pt(11); p_q.font.color.rgb = PRIMARY_DARK; p_q.space_after = Pt(2)
        p_a = tf.add_paragraph(); p_a.text = a; p_a.font.size = Pt(10); p_a.font.color.rgb = TEXT_MUTED; p_a.space_after = Pt(2)
        p_t = tf.add_paragraph(); p_t.text = f"★ {t_tip}"; p_t.font.bold = True; p_t.font.size = Pt(9.5); p_t.font.color.rgb = PRIMARY_UMBER; p_t.space_after = Pt(8)

    # =========================================================================
    # SLIDE 16: Technical Judge Q&A Defense (Category: Algorithms & Geospatial)
    # =========================================================================
    s16 = prs.slides.add_slide(blank_layout)
    add_header(s16, "Judges Q&A Defense: Geospatial Algorithms & Search Scalability", "15 // TECHNICAL DEFENSE")

    add_card(s16, Inches(0.8), Inches(1.7), Inches(11.733), Inches(5.1))
    tb = s16.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(11.3), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True

    qa_a = [
        ("Judge Q4: How does your Haversine calculation handle Earth's non-spherical shape (Oblate Spheroid)?",
         "Answer: Haversine assumes a spherical Earth with mean radius R = 6,371 km. While Vincenty's formula accounts for ellipsoidal flattening, its computational cost is ~5x higher. For regional construction procurement within a 100 km radius, the error margin of Haversine is under 0.3% (less than 300 meters), which is negligible compared to actual road traffic deviations and freight trucking tolerances.",
         "Defense Tip: Point out that O(1) Haversine arithmetic allows calculating distances for 1,000+ yards in under 4 milliseconds in Node.js."),

        ("Judge Q5: How does your spatial query scale when there are 100,000 suppliers in the database?",
         "Answer: We utilize MongoDB's native 2dsphere indexing built on Google's S2 spherical geometry library. Rather than evaluating every record, MongoDB indexes coordinates on a hierarchical Hilbert curve. Spatial bounding box queries run in O(log N) time complexity. Additionally, we index { ownerId: 1, materialType: 1 } so inventory joins occur on indexed memory pointers.",
         "Defense Tip: Mention that our API response payload size is clamped using .lean() in Mongoose, eliminating heavy ODM document wrapping overhead."),

        ("Judge Q6: What happens if a contractor submits invalid or malformed coordinates (e.g. Latitude = 200°)?",
         "Answer: We implement defense-in-depth: At the database level, Mongoose enforces coordinate validation validators (-180 ≤ lng ≤ 180 and -90 ≤ lat ≤ 90). At the controller level, parseFloat() checks for NaN and automatically falls back to the nearest regional industrial hub (Bilaspur/Raipur).",
         "Defense Tip: Show that system never crashes or yields 500 errors on malformed telemetry.")
    ]

    for q, a, t_tip in qa_a:
        p_q = tf.add_paragraph(); p_q.text = q; p_q.font.bold = True; p_q.font.size = Pt(11); p_q.font.color.rgb = PRIMARY_DARK; p_q.space_after = Pt(2)
        p_a = tf.add_paragraph(); p_a.text = a; p_a.font.size = Pt(10); p_a.font.color.rgb = TEXT_MUTED; p_a.space_after = Pt(2)
        p_t = tf.add_paragraph(); p_t.text = f"★ {t_tip}"; p_t.font.bold = True; p_t.font.size = Pt(9.5); p_t.font.color.rgb = PRIMARY_UMBER; p_t.space_after = Pt(8)

    # =========================================================================
    # SLIDE 17: Technical Judge Q&A Defense (Category: AI vs Deterministic Rules)
    # =========================================================================
    s17 = prs.slides.add_slide(blank_layout)
    add_header(s17, "Judges Q&A Defense: Why Deterministic Math Over Generative AI?", "16 // TECHNICAL DEFENSE")

    add_card(s17, Inches(0.8), Inches(1.7), Inches(11.733), Inches(5.1))
    tb = s17.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(11.3), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True

    qa_ai = [
        ("Judge Q7: Why did you not use an LLM (e.g. GPT-4, Llama) or neural network for the material estimator?",
         "Answer: Civil engineering structures are governed by legal liability and life-safety codes (IS 456:2000). Generative LLMs suffer from non-deterministic hallucinations, token latency, and floating-point unpredictability (e.g., estimating 150 bags instead of 180 bags could cause structural failure during slab casting). Our rule-based deterministic engine guarantees 100% mathematical reproducibility, zero token API costs, zero internet dependency, and sub-millisecond calculation speeds.",
         "Defense Tip: Emphasize that the user asked for formulas with transparent derivation; our UI displays the exact IS 456 formula breakdown to users."),

        ("Judge Q8: How did you implement Multilingual support without using translation APIs?",
         "Answer: We built a compiled dictionary mapping civil terminology across English, शुद्ध हिन्दी (Shuddh Hindi), and Hinglish / Chhattisgarhi mandi vernacular (e.g. Saria, Reti, Gitti, Brass, Chhat Dhalai). Because construction terminology in Central India is highly localized, generic cloud translation APIs frequently mistranslate terms like 'Brass' (100 cu.ft) into the alloy metal 'पीतल', which confuses contractors.",
         "Defense Tip: Highlighting domain-specific localization demonstrates deep ground-level understanding of the civil industry."),

        ("Judge Q9: How do you handle race conditions when two supplier staff members update prices simultaneously?",
         "Answer: MongoDB provides document-level atomic locks on update operations. Our batch synchronization engine uses atomic bulkWrite / findOneAndUpdate operations with explicit lastUpdatedTimestamp assignment, guaranteeing serializability without dirty writes.",
         "Defense Tip: Mention compound index (ownerId + materialType) ensures atomic overwrites touch only the target tenant records.")
    ]

    for q, a, t_tip in qa_ai:
        p_q = tf.add_paragraph(); p_q.text = q; p_q.font.bold = True; p_q.font.size = Pt(11); p_q.font.color.rgb = PRIMARY_DARK; p_q.space_after = Pt(2)
        p_a = tf.add_paragraph(); p_a.text = a; p_a.font.size = Pt(10); p_a.font.color.rgb = TEXT_MUTED; p_a.space_after = Pt(2)
        p_t = tf.add_paragraph(); p_t.text = f"★ {t_tip}"; p_t.font.bold = True; p_t.font.size = Pt(9.5); p_t.font.color.rgb = PRIMARY_UMBER; p_t.space_after = Pt(8)

    # =========================================================================
    # SLIDE 18: Summary & Future Scope (Closing Slide)
    # =========================================================================
    s18 = prs.slides.add_slide(blank_layout)
    bg18 = s18.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg18.fill.solid()
    bg18.fill.fore_color.rgb = BG_DARK
    bg18.line.color.rgb = BG_DARK

    tbox18 = s18.shapes.add_textbox(Inches(1.0), Inches(1.3), Inches(11.3), Inches(5.2))
    tf18 = tbox18.text_frame
    tf18.word_wrap = True

    p0 = tf18.paragraphs[0]
    p0.text = "EXECUTIVE SUMMARY & PRODUCTION ROADMAP"
    p0.font.size = Pt(11); p0.font.bold = True; p0.font.color.rgb = PRIMARY_UMBER; p0.space_after = Pt(8)

    p1 = tf18.add_paragraph()
    p1.text = "STRUCT // Chhattisgarh Engineering Summary"
    p1.font.size = Pt(28); p1.font.bold = True; p1.font.color.rgb = TEXT_WHITE; p1.space_after = Pt(14)

    summary_bullets = [
        "Delivered a production-ready, fully responsive B2B procurement exchange connecting contractors directly to verified industrial steel & cement yards.",
        "Implemented deterministic IS 456 / CPWD mathematical estimation across 3 languages with 1-click RFQ dispatch.",
        "Architected high-density geospatial search engine using MongoDB 2dsphere indexing and Haversine proximity algorithms.",
        "Enforced multi-layered enterprise security: NoSQL operator sanitization, tiered rate limiting, and Zod phone validations.",
        "Future Scope: IoT Weighbridge integration at yard gates, automated e-Way bill synchronization, and multi-modal rail freight telemetry."
    ]
    for b in summary_bullets:
        bp = tf18.add_paragraph()
        bp.text = f"• {b}"
        bp.font.size = Pt(12); bp.font.color.rgb = RGBColor(210, 205, 195); bp.space_after = Pt(8)

    p_close = tf18.add_paragraph()
    p_close.text = "Thank You. Open for Questions from the Technical Jury Panel."
    p_close.font.size = Pt(16); p_close.font.bold = True; p_close.font.color.rgb = PRIMARY_UMBER
    p_close.space_before = Pt(16)

    # Save presentation
    output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "STRUCT_Chhattisgarh_Presentation.pptx")
    prs.save(output_path)
    print(f"[SUCCESS] Presentation generated successfully at: {output_path}")

if __name__ == "__main__":
    create_deck()
