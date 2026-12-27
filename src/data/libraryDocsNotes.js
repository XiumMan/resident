// Comprehensive multi-section Clinical Notes & Society Guideline Updates
// Every document contains 4–5 structured sections with deep clinical prose,
// differential/protocol tables, key bullets, and color-coded callout boxes.

export function sectionsToEditableText(sections = []) {
  return sections
    .map((sec) => {
      const parts = [`## ${sec.heading}`];
      if (sec.paragraphs?.length) {
        parts.push(sec.paragraphs.join('\n\n'));
      }
      if (sec.bullets?.length) {
        parts.push(sec.bullets.map((b) => `• ${b.label}: ${b.text}`).join('\n'));
      }
      if (sec.callout?.text) {
        parts.push(`> ${sec.callout.title}: ${sec.callout.text}`);
      }
      return parts.join('\n\n');
    })
    .join('\n\n');
}

export function parseEditableTextToSections(rawText = '') {
  const clean = rawText.trim();
  if (!clean) {
    return [
      {
        id: 'sec-1',
        heading: 'Clinical Overview',
        paragraphs: ['Add your clinical summary, diagnostic criteria, and bedside anchors here.'],
      },
    ];
  }
  const blocks = clean.split(/\n(?=##\s+)/);
  return blocks.map((block, idx) => {
    const lines = block.trim().split('\n');
    let heading = `Section ${idx + 1}`;
    let startIdx = 0;
    if (lines[0].startsWith('## ')) {
      heading = lines[0].replace(/^##\s+/, '').trim();
      startIdx = 1;
    }
    const paragraphs = [];
    const bullets = [];
    let callout = null;
    let paraBuf = [];
    const flushPara = () => {
      if (paraBuf.length) {
        paragraphs.push(paraBuf.join(' ').trim());
        paraBuf = [];
      }
    };
    for (let i = startIdx; i < lines.length; i += 1) {
      const line = lines[i].trim();
      if (!line) {
        flushPara();
        continue;
      }
      if (line.startsWith('• ') || line.startsWith('- ')) {
        flushPara();
        const content = line.slice(2).trim();
        const colon = content.indexOf(':');
        if (colon > 0 && colon < 48) {
          bullets.push({ label: content.slice(0, colon).trim(), text: content.slice(colon + 1).trim() });
        } else {
          bullets.push({ label: 'Key Point', text: content });
        }
      } else if (line.startsWith('> ')) {
        flushPara();
        const cText = line.slice(2).trim();
        const colon = cText.indexOf(':');
        callout = {
          tone: 'rule',
          title: colon > 0 && colon < 40 ? cText.slice(0, colon).trim() : 'Clinical Callout',
          text: colon > 0 && colon < 40 ? cText.slice(colon + 1).trim() : cText,
        };
      } else {
        paraBuf.push(line);
      }
    }
    flushPara();
    return {
      id: `sec-${idx + 1}`,
      heading,
      paragraphs,
      bullets: bullets.length ? bullets : undefined,
      callout: callout || undefined,
    };
  });
}

export function buildStructuredNoteFromPlain(title, body, contextLabel = 'Saved from Study') {
  const parts = String(body || '')
    .split(/\n{2,}/)
    .map((x) => x.trim())
    .filter(Boolean);
  const overview = parts[0] || String(body || title);
  const detail = parts.slice(1).join('\n\n') || `Review the core mechanism and diagnostic thresholds linked to ${title}.`;
  return [
    {
      id: 'sec-overview',
      heading: '1. Clinical Overview',
      paragraphs: [overview],
    },
    {
      id: 'sec-details',
      heading: '2. Mechanism & Protocol Details',
      paragraphs: [detail],
    },
    {
      id: 'sec-application',
      heading: '3. Exam & Ward Application',
      paragraphs: [
        `Origin: ${contextLabel}. Anchor this rule alongside first-line stabilization steps, contraindications, and confirmatory testing criteria when reviewing timed vignettes.`,
      ],
      callout: {
        tone: 'tip',
        title: 'Active Recall Prompt',
        text: `Can you state the single first step AND the classic contraindicated intervention for "${title}" without looking back?`,
      },
    },
  ];
}

export const INITIAL_LIBRARY_NOTES = [
  {
    id: 'note-rv-mi',
    title: 'RV Infarction Hemodynamic Rule',
    subtitle: 'Proximal RCA occlusion, V4R ECG confirmation, preload dependence & nitrate avoidance',
    topic: 'Cardiology',
    tag: 'CVS · High-Yield',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK'],
    source: 'FCPS Part 1 · Q1',
    author: 'Dr. Ahmed',
    authorRole: 'Resident · Internal Medicine',
    authorAvatar: 'dr1',
    readTime: '6 min read',
    updatedAt: 'Today, 09:40',
    pinned: true,
    body:
      'Inferior STEMI (STE III > II, aVF) + hypotension + raised JVP (Kussmaul sign) + clear lungs = acute right ventricular infarction. Restore RV preload with isotonic saline and avoid nitrates.',
    sections: [
      {
        id: 'rv-path',
        heading: '1. Hemodynamic Pathophysiology & Coronary Anatomy',
        paragraphs: [
          'In approximately 80–85% of adults, the right coronary artery (RCA) is dominant and supplies the acute marginal branches feeding the right ventricular (RV) free wall, the SA node, and the AV node. Proximal RCA occlusion prior to these marginal branches causes simultaneous inferior left ventricular (LV) ischemia and acute RV free-wall infarction.',
          'Because the stunned RV operates as a thin-walled, low-pressure volume pump, acute loss of contractility prevents it from pushing venous return through the pulmonary vascular bed. Left ventricular preload falls sharply even when LV systolic function is preserved, producing low-output cardiogenic shock despite completely clear lung fields.',
        ],
        bullets: [
          { label: 'Why lungs stay clear', text: 'The failing RV cannot flood the pulmonary capillaries, so crackles, orthopnea, and pulmonary edema are absent.' },
          { label: 'Arrhythmia risk', text: 'Inferior/RV ischemia frequently triggers sinus bradycardia (Bezold-Jarisch reflex) and high-grade AV nodal block.' },
        ],
      },
      {
        id: 'rv-ecg',
        heading: '2. Bedside Presentation & Lead V4R Criteria',
        paragraphs: [
          'The diagnostic bedside triad is hypotension, elevated jugular venous pressure with a positive Kussmaul sign (paradoxical JVP rise during inspiration), and clear bilateral breath sounds in the setting of acute chest pain or diaphoresis.',
          'Every patient presenting with inferior ST-segment elevation (leads II, III, aVF) requires an immediate right-sided precordial ECG before any venodilator is given. ST elevation of ≥ 1 mm in lead V4R carries >88% sensitivity and specificity for acute RV involvement but is frequently transient—disappearing within 10–12 hours of symptom onset.',
        ],
        callout: {
          tone: 'rule',
          title: 'Lead III > Lead II Golden Rule',
          text: 'ST elevation in Lead III exceeding Lead II plus reciprocal ST depression in aVL strongly points to proximal RCA occlusion (RV MI risk). When Lead II ≥ Lead III with lateral changes, suspect the left circumflex artery.',
        },
      },
      {
        id: 'rv-diff',
        heading: '3. Differential Diagnosis of Hypotension + Clear Lungs + High JVP',
        paragraphs: [
          'Board vignettes frequently test your ability to separate RV infarction from obstructive shock causes that share distended neck veins and clear lung auscultation.',
        ],
        table: {
          headers: ['Condition', 'Key Bedside Clue', 'ECG / Imaging', 'Immediate Action'],
          rows: [
            ['RV Infarction', 'Inferior pain, Kussmaul sign, clear lungs', 'STE III > II, V4R ≥ 1 mm', 'IV 0.9% NaCl 500 mL + PCI'],
            ['Tension PTX', 'Tracheal shift away, hyper-resonance', 'Clinical dx (no CXR delay)', 'Needle/finger decompression'],
            ['Cardiac Tamponade', 'Muffled heart sounds, pulsus paradoxus >10', 'Electrical alternans, low voltage', 'Emergent pericardiocentesis'],
            ['Massive PE', 'Acute hypoxia, pleuritic pain, tachycardia', 'S1Q3T3 / RV strain on echo', 'Anticoagulation / lysis'],
          ],
        },
      },
      {
        id: 'rv-rx',
        heading: '4. Stepwise Acute Resuscitation Protocol',
        paragraphs: [
          'Management centers on preserving RV filling pressures, maintaining synchronous atrioventricular contraction, and achieving rapid epicardial reperfusion via primary percutaneous coronary intervention (PCI).',
        ],
        bullets: [
          { label: 'Step 1 — Fluid Challenge', text: 'Infuse 250–500 mL isotonic 0.9% NaCl rapidly while reassessing systemic BP, JVP height, and lung bases. Avoid excessive volume overload (>1.5 L) which shifts the septum leftward and impairs LV filling.' },
          { label: 'Step 2 — Antiplatelets & PCI', text: 'Administer aspirin 300 mg chewed + P2Y12 inhibitor (ticagrelor or prasugrel) and activate the catheterization lab immediately (target door-to-balloon < 90 min).' },
          { label: 'Step 3 — AV Synchrony & Pressors', text: 'Maintain atrial kick—cardiovert unstable AF or pace symptomatic complete heart block. Start norepinephrine if BP remains < 90 mmHg despite adequate preload.' },
        ],
      },
      {
        id: 'rv-traps',
        heading: '5. Fatal Board Traps & Contraindications',
        paragraphs: [
          'Reflexive administration of standard "MONA" chest-pain orders is the single most common fatal error tested in RV infarction stems.',
        ],
        callout: {
          tone: 'danger',
          title: 'NEVER Give Preload-Reducing Drugs',
          text: 'Avoid sublingual/IV nitroglycerin, loop diuretics (furosemide), morphine, and high-dose beta-blockers in hypotensive inferior STEMI until right-sided V4R confirms the RV is spared.',
        },
      },
    ],
  },
  {
    id: 'note-rta',
    title: 'Type 1 vs Type 2 vs Type 4 RTA Complete Guide',
    subtitle: 'Normal anion gap acidosis, urine pH cutoffs, potassium shifts & classic causes',
    topic: 'Renal & Acid-Base',
    tag: 'Renal · Physiology',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK'],
    source: 'Learn · Acid-Base',
    author: 'Dr. Ahmed',
    authorRole: 'Resident · Internal Medicine',
    authorAvatar: 'dr1',
    readTime: '7 min read',
    updatedAt: 'Yesterday',
    pinned: true,
    body:
      'Normal anion gap metabolic acidosis differentiation across distal (Type 1), proximal (Type 2), and hypoaldosteronism (Type 4) renal tubular acidosis.',
    sections: [
      {
        id: 'rta-approach',
        heading: '1. Four-Step Acid-Base Entry Workflow',
        paragraphs: [
          'Every renal tubular acidosis (RTA) presents with a hyperchloremic, normal anion gap metabolic acidosis (AG = Na⁺ − [Cl⁻ + HCO₃⁻], normal 8–12 mEq/L). Before diagnosing RTA, confirm gastrointestinal bicarbonate loss (severe diarrhea, high-output ileostomy, ureterosigmoidostomy) is absent.',
          'Next, inspect the serum potassium and spot urine pH obtained DURING active systemic acidemia (serum HCO₃⁻ < 20 mEq/L). In a healthy kidney facing metabolic acidosis, distal intercalated cells acidify urine maximally to pH < 5.3–5.5.',
        ],
        bullets: [
          { label: 'Positive Urine Anion Gap', text: 'UAG = (UNa + UK) − UCl. In diarrhea, kidneys excrete NH₄Cl driving UAG negative. In RTA, impaired NH₄⁺ excretion produces a positive UAG.' },
          { label: 'Key Screening Rule', text: 'Spot urine pH > 5.5 in systemic acidemia immediately narrows the diagnosis to Distal (Type 1) RTA.' },
        ],
      },
      {
        id: 'rta-table',
        heading: '2. Side-by-Side Comparison: Type 1, Type 2 & Type 4 RTA',
        paragraphs: [
          'Keep this matrix anchored—nearly every postgraduate renal physiology stem tests one row of this comparison.',
        ],
        table: {
          headers: ['Feature', 'Type 1 (Distal)', 'Type 2 (Proximal)', 'Type 4 (Hyperkalemic)'],
          rows: [
            ['Nephron Defect', 'α-intercalated cell H⁺ secretion', 'Proximal tubule HCO₃⁻ reabsorption', 'Hypoaldosteronism / resistance'],
            ['Serum K⁺', 'Low (hypokalemia)', 'Low (hypokalemia)', 'HIGH (hyperkalemia)'],
            ['Urine pH (acidemic)', 'ALWAYS > 5.5', '< 5.5 at steady state', '< 5.5 (impaired NH₄⁺)'],
            ['Kidney Stones', 'Yes (Ca-phosphate, high pH)', 'Rare (citrate preserved)', 'None'],
            ['Classic Associations', 'Sjögren, SLE, amphotericin B', 'Fanconi, myeloma, tenofovir', 'Diabetes, ACEi/ARB, TMP-SMX'],
          ],
        },
      },
      {
        id: 'rta-mech',
        heading: '3. Why Urine pH Differs Between Type 1 and Type 2',
        paragraphs: [
          'In Type 1 (distal) RTA, α-intercalated cells in the collecting duct cannot pump H⁺ into the lumen via H⁺-ATPase or H⁺/K⁺-ATPase. Consequently, the urine can NEVER be acidified below pH 5.5, even during severe metabolic acidemia. Alkaline urine combined with low urinary citrate (reabsorbed aggressively in acidemia) precipitates calcium phosphate stones and nephrocalcinosis.',
          'In Type 2 (proximal) RTA, the proximal convoluted tubule reabsorbs HCO₃⁻ only up to a lowered threshold (~15 mEq/L). Once serum bicarbonate falls below that threshold, filtered bicarbonate drops low enough for the proximal tubule to reclaim it—and the intact distal collecting duct acidifies urine normally below pH 5.5. Always look for accompanying Fanconi syndrome (glycosuria with normal serum glucose, aminoaciduria, phosphaturia).',
        ],
      },
      {
        id: 'rta-rx',
        heading: '4. Targeted Replacement & Management Traps',
        paragraphs: [
          'Therapy differs significantly because of the severity of bicarbonate wasting and potassium risk across the three subtypes.',
        ],
        bullets: [
          { label: 'Type 1 Treatment', text: 'Low-dose oral potassium citrate (1–2 mEq/kg/day) simultaneously corrects acidemia, replaces K⁺, and restores urinary citrate to halt stone formation.' },
          { label: 'Type 2 Treatment', text: 'Requires large doses of alkali (10–15 mEq/kg/day) plus potassium supplements; over-correcting with sodium bicarbonate paradoxically worsens hypokalemia via aldosterone activation.' },
          { label: 'Type 4 Treatment', text: 'Stop offending drugs (NSAIDs, trimethoprim, spironolactone, excess ACEi), restrict dietary K⁺, consider loop diuretics or fludrocortisone if refractory.' },
        ],
        callout: {
          tone: 'tip',
          title: 'Classic Board Trigger',
          text: 'Middle-aged woman with dry eyes/mouth (Sjögren), bone pain, bilateral nephrocalcinosis, K⁺ 2.8, normal AG acidosis, and urine pH 6.8 = Distal (Type 1) RTA.',
        },
      },
    ],
  },
  {
    id: 'note-asthma-co2',
    title: 'Acute Asthma Severity & Normal PaCO2 Red Flag',
    subtitle: 'BTS/SIGN stratification, silent chest cues & magnesium sulfate escalation',
    topic: 'Respiratory',
    tag: 'BTS · Critical',
    examTags: ['MRCP 1', 'PLAB 1', 'FCPS 1'],
    source: 'Ward Pulmonology',
    author: 'Dr. Ahmed',
    authorRole: 'Resident · Internal Medicine',
    authorAvatar: 'dr1',
    readTime: '6 min read',
    updatedAt: 'Yesterday',
    pinned: false,
    body:
      'Normal or rising PaCO2 in acute asthma signals respiratory fatigue and imminent arrest. Escalate immediately to IV hydrocortisone, magnesium sulfate, and ICU review.',
    sections: [
      {
        id: 'asthma-phys',
        heading: '1. Why a "Normal" ABG Can Be Deadly',
        paragraphs: [
          'During an uncomplicated acute asthma flare, intense hypoxic drive and airway mechanoreceptor stimulation produce brisk hyperventilation. Arterial carbon dioxide (PaCO₂) therefore drops well below normal (< 4.5 kPa or < 34 mmHg), creating an expected acute respiratory alkalosis.',
          'When bronchospasm persists and respiratory muscles begin to fatigue, minute ventilation falls back toward baseline. A "normal" PaCO₂ (4.6–6.0 kPa / 35–45 mmHg) in an acutely dyspneic asthmatic is NOT reassurance—it marks exhaustion and transition into life-threatening ventilatory failure.',
        ],
      },
      {
        id: 'asthma-tiers',
        heading: '2. Acute Asthma Severity Classification (BTS/SIGN)',
        paragraphs: [
          'Classify every patient immediately using PEFR, oxygenation, speech, vital signs, and arterial blood gas results.',
        ],
        table: {
          headers: ['Parameter', 'Acute Severe', 'Life-Threatening', 'Near-Fatal'],
          rows: [
            ['PEFR (% best/pred)', '33–50%', '< 33%', 'Unmeasurable'],
            ['SpO₂ / PaO₂', '≥ 92%', '< 92% / PaO₂ < 8 kPa', 'Severe hypoxia'],
            ['PaCO₂', 'Low (< 4.5 kPa)', 'NORMAL (4.6–6.0 kPa)', 'ELEVATED (> 6.0 kPa)'],
            ['Clinical Signs', 'Cannot finish sentences, RR ≥ 25, HR ≥ 110', 'Silent chest, cyanosis, exhaustion, arrhythmia', 'Requires mechanical ventilation'],
          ],
        },
      },
      {
        id: 'asthma-steps',
        heading: '3. Immediate Escalation Protocol',
        paragraphs: [
          'Treat moderate-to-severe presentations aggressively in parallel—never withhold systemic steroids waiting for nebulizer response.',
        ],
        bullets: [
          { label: 'Controlled Oxygen', text: 'Deliver high-flow O₂ via non-rebreather or Venturi mask targeting SpO₂ 94–98% (unlike COPD).' },
          { label: 'Back-to-Back Nebulizers', text: 'Oxygen-driven salbutamol 5 mg + ipratropium bromide 0.5 mg q15–20 min during the first hour.' },
          { label: 'Systemic Corticosteroids', text: 'Oral prednisolone 40–50 mg daily × 5–7 days, or IV hydrocortisone 100 mg q6h if vomiting or critically unwell.' },
          { label: 'IV Magnesium Sulfate', text: 'Administer single-dose IV MgSO₄ 1.2–2 g over 20 minutes for life-threatening features or poor initial response.' },
        ],
        callout: {
          tone: 'danger',
          title: 'Early ICU / Anesthetics Call',
          text: 'Call senior airway specialists IMMEDIATELY for silent chest, confusion, hypotension, bradycardia, or normal/rising PaCO₂. Never administer sedatives or routine antibiotics without bacterial signs.',
        },
      },
      {
        id: 'asthma-discharge',
        heading: '4. Post-Stabilization & Safe Discharge Checklist',
        paragraphs: [
          'Patients may be discharged only after PEFR remains > 75% predicted with diurnal variability < 25%, stable on regular inhaled therapy for 24 hours, inhaler technique verified, and a written personal asthma action plan issued with GP review within 48 hours.',
        ],
      },
    ],
  },
  {
    id: 'note-addison',
    title: 'Addisonian (Adrenal) Crisis Complete Protocol',
    subtitle: 'Triad of shock, electrolyte derangements & hydrocortisone resuscitation',
    topic: 'Endocrinology',
    tag: 'Endo · Emergency',
    examTags: ['MRCP 1', 'FCPS 1', 'PLAB 1'],
    source: 'MRCP Part 1 · Q2',
    author: 'Dr. Ahmed',
    authorRole: 'Resident · Internal Medicine',
    authorAvatar: 'dr1',
    readTime: '5 min read',
    updatedAt: '2d ago',
    pinned: false,
    body:
      'Refractory hypotension with hyponatremia, hyperkalemia, and hypoglycemia mandates immediate IV hydrocortisone 100 mg and rapid isotonic saline.',
    sections: [
      {
        id: 'add-triad',
        heading: '1. Recognizing the Biochemical & Clinical Triad',
        paragraphs: [
          'Acute adrenal crisis is precipitated by infection, trauma, surgery, or abrupt withdrawal of chronic exogenous steroids. Patients present with distributive/hypovolemic shock unresponsive to fluids and vasopressors, accompanied by severe abdominal pain, nausea, vomiting, and confusion.',
          'Primary adrenal insufficiency (Addison disease—most often autoimmune or tuberculous) impairs both cortisol and aldosterone synthesis, generating the classic laboratory triad: hyponatremia, hyperkalemia, and hypoglycemia (often alongside mild eosinophilia and hypercalcemia).',
        ],
      },
      {
        id: 'add-diff',
        heading: '2. Primary vs Secondary Adrenal Insufficiency',
        paragraphs: [
          'Hyperkalemia and skin hyperpigmentation cleanly distinguish primary adrenal failure from pituitary/steroid-withdrawal secondary failure.',
        ],
        table: {
          headers: ['Feature', 'Primary (Addison)', 'Secondary (Pituitary / Steroids)'],
          rows: [
            ['ACTH Level', 'HIGH (loss of feedback)', 'Low / inappropriately normal'],
            ['Hyperpigmentation', 'Yes (palmar creases, buccal mucosa)', 'Absent'],
            ['Serum Potassium', 'HIGH (aldosterone loss)', 'Normal (RAAS intact)'],
            ['Volume / BP', 'Marked hypotension & salt craving', 'Milder hypotension'],
          ],
        },
      },
      {
        id: 'add-rx',
        heading: '3. Emergency Resuscitation (First 60 Minutes)',
        paragraphs: [
          'If time permits during IV cannulation, draw serum cortisol, ACTH, electrolytes, glucose, and lactate—but NEVER delay hydrocortisone for laboratory turnaround or a short Synacthen test.',
        ],
        bullets: [
          { label: 'IV Hydrocortisone', text: '100 mg IV bolus STAT, followed by 200 mg/24 hr continuous infusion (or 50 mg IV q6h) until clinically stable.' },
          { label: 'Rapid Crystalloid', text: 'Infuse 1 L of 0.9% NaCl over 1 hour (with additional liters guided by BP and urine output).' },
          { label: 'Hypoglycemia Rescue', text: 'Administer 50 mL of 50% dextrose (or 100 mL 20% dextrose) if capillary glucose < 4.0 mmol/L.' },
          { label: 'Treat Precipitant', text: 'Draw blood cultures and start empirical antibiotics if sepsis or fever triggered decompensation.' },
        ],
        callout: {
          tone: 'rule',
          title: 'Why Fludrocortisone Is NOT Needed Acutely',
          text: 'At stress doses (≥ 50–100 mg/day), hydrocortisone cross-activates mineralocorticoid receptors completely—oral fludrocortisone is restarted only once IV hydrocortisone tapers down.',
        },
      },
      {
        id: 'add-sick',
        heading: '4. Long-Term Sick Day Rules',
        paragraphs: [
          'Every adrenal insufficiency patient must carry a Steroid Emergency Card, wear a medical alert bracelet, DOUBLE oral glucocorticoid dosing during febrile illness, and keep an injectable IM hydrocortisone 100 mg home kit for vomiting or trauma.',
        ],
      },
    ],
  },
  {
    id: 'note-pica-aica',
    title: 'Brainstem Stroke Localization: PICA vs AICA vs Medial',
    subtitle: 'Rule of 4 cranial nerve anatomy & crossed sensory deficits',
    topic: 'Neurology',
    tag: 'Neuro · Brainstem',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK'],
    source: 'Brainstem Atlas',
    author: 'Dr. Ahmed',
    authorRole: 'Resident · Internal Medicine',
    authorAvatar: 'dr1',
    readTime: '6 min read',
    updatedAt: '3d ago',
    pinned: false,
    body:
      'Compare lateral medullary (PICA / Wallenberg), lateral pontine (AICA), and medial medullary syndromes cleanly using cranial nerve nuclei and crossed sensory tracts.',
    sections: [
      {
        id: 'bs-rule4',
        heading: '1. The Rule of 4 Method for Instant Localization',
        paragraphs: [
          'Developed by Peter Gates, the Rule of 4 replaces dense brainstem cross-sections with two clean structure groups: four midline "M" tracts supplied by paramedian perforators, and four lateral "S" tracts supplied by circumferential arteries (PICA, AICA, SCA).',
        ],
        bullets: [
          { label: '4 Midline "M" Structures', text: 'Motor pathway (corticospinal), Medial lemniscus (vibration/proprioception), Medial longitudinal fasciculus (conjugate gaze), Motor nuclei (CN III, IV, VI, XII — factors of 12).' },
          { label: '4 Lateral "S" Structures', text: 'Spinocerebellar (ataxia), Spinothalamic (contralateral body pain/temp), Sensory nucleus of CN V (ipsilateral facial pain/temp), Sympathetic chain (ipsilateral Horner syndrome).' },
        ],
      },
      {
        id: 'bs-table',
        heading: '2. High-Yield Brainstem Stroke Comparison',
        paragraphs: [
          'Use dysphagia/hoarseness versus facial paralysis/hearing loss to split lateral medullary from lateral pontine stems in under five seconds.',
        ],
        table: {
          headers: ['Syndrome / Artery', 'Unique Defining Signs', 'Shared Lateral Features', 'Ipsilateral CN'],
          rows: [
            ['Wallenberg (PICA)', 'Dysphagia, hoarseness, hiccups (nucleus ambiguus)', 'Horner, ataxia, crossed pain/temp', 'CN IX, X'],
            ['Lateral Pontine (AICA)', 'Facial paralysis + hearing loss/tinnitus', 'Horner, ataxia, crossed pain/temp', 'CN VII, VIII'],
            ['Medial Medullary (ASA)', 'Contralateral hemiparesis + vibration loss', 'No Horner or pain/temp loss', 'CN XII (tongue deviates to lesion)'],
            ['Weber (PCA / Midbrain)', 'Contralateral hemiparesis', 'Eye down & out + ptosis + mydriasis', 'CN III'],
          ],
        },
      },
      {
        id: 'bs-workup',
        heading: '3. Acute Imaging & Swallow Safety',
        paragraphs: [
          'Posterior circulation ischemia is frequently missed on early non-contrast CT head due to bony skull-base beam-hardening artifact. Non-contrast CT remains mandatory first solely to exclude hemorrhage before thrombolysis, followed by MRI with diffusion-weighted imaging (DWI) and CT angiography of head/neck vessels to detect vertebral artery dissection in younger patients.',
        ],
        callout: {
          tone: 'danger',
          title: 'Aspiration Trap in Wallenberg Syndrome',
          text: 'NEVER administer oral aspirin or fluids before formal bedside swallow screening in lateral medullary infarction—nucleus ambiguus damage produces silent aspiration pneumonia.',
        },
      },
      {
        id: 'bs-recovery',
        heading: '4. Secondary Prevention & Red Flags',
        paragraphs: [
          'Screen aggressively for vertebral artery dissection (recent neck trauma, chiropractic manipulation, acute unilateral posterior neck pain) and treat with antiplatelet therapy or anticoagulation per neurology guidance alongside high-intensity statin and BP control.',
        ],
      },
    ],
  },
  {
    id: 'note-gca',
    title: 'Giant Cell (Temporal) Arteritis Complete Protocol',
    subtitle: 'Immediate vision-saving steroid timing, biopsy persistence & bone protection',
    topic: 'Rheumatology',
    tag: 'NICE · Rheum',
    examTags: ['PLAB 1', 'MRCP 1', 'Step 2 CK'],
    source: 'PLAB 1 · Q1',
    author: 'Dr. Ahmed',
    authorRole: 'Resident · Internal Medicine',
    authorAvatar: 'dr1',
    readTime: '5 min read',
    updatedAt: '4d ago',
    pinned: false,
    body:
      'Suspected GCA demands immediate oral prednisolone (or IV methylprednisolone if visual loss) without delaying for temporal artery biopsy.',
    sections: [
      {
        id: 'gca-dx',
        heading: '1. Clinical Presentation & Polymyalgia Overlap',
        paragraphs: [
          'Giant cell arteritis (GCA) is a granulomatous large-vessel vasculitis affecting adults almost exclusively over age 50 (peak 70–80 years). Inflammation of branches of the external carotid artery drives new-onset unilateral throbbing temporal headache, scalp tenderness when combing hair, and jaw claudication (highest positive likelihood ratio).',
          'Approximately 40–50% of patients also exhibit polymyalgia rheumatica (PMR): bilateral morning shoulder and hip-girdle stiffness lasting >45 minutes with markedly elevated ESR/CRP.',
        ],
      },
      {
        id: 'gca-table',
        heading: '2. Large-Vessel & Mimic Comparison',
        paragraphs: [
          'Differentiating GCA from Takayasu arteritis and isolated PMR directly dictates initial steroid dosing.',
        ],
        table: {
          headers: ['Condition', 'Typical Age', 'Key Clues', 'Initial Steroid Dose'],
          rows: [
            ['GCA (No Visual Loss)', '> 50 yrs', 'Temple headache, jaw claudication, ESR > 50', 'PO Prednisolone 40–60 mg daily'],
            ['GCA (Visual Symptoms)', '> 50 yrs', 'Amaurosis fugax, diplopia, vision loss', 'IV Methylpred 500–1000 mg × 3d'],
            ['Isolated PMR', '> 50 yrs', 'Proximal shoulder/hip stiffness, no headache', 'PO Prednisolone 15–20 mg daily'],
            ['Takayasu Arteritis', '< 40 yrs', 'Absent radial pulse, BP discrepancy, bruits', 'High-dose steroids + DMARDs'],
          ],
        },
      },
      {
        id: 'gca-rx',
        heading: '3. Immediate Treatment & Biopsy Timing',
        paragraphs: [
          'Permanent blindness from anterior ischemic optic neuropathy (AION) can strike the contralateral eye within days if steroids are withheld. Initiate therapy IMMEDIATELY on clinical suspicion—never await ESR normalization, ultrasound, or surgical biopsy.',
        ],
        bullets: [
          { label: 'Confirmation', text: 'Color Doppler temporal artery ultrasound ("halo sign") or temporal artery biopsy (skip lesions occur, so sample ≥ 1.5–2 cm).' },
          { label: 'Biopsy Window', text: 'Granulomatous histology remains positive for 1–2 weeks AFTER glucocorticoids start.' },
          { label: 'Prophylaxis', text: 'Co-prescribe PPI gastroprotection, calcium/vitamin D, bisphosphonate bone protection, and screen for thoracic aortic aneurysm.' },
        ],
        callout: {
          tone: 'rule',
          title: 'Steroid-Sparing Adjunct',
          text: 'Tocilizumab (IL-6 receptor antagonist) is approved for relapsing or refractory GCA to taper cumulative steroid exposure safely.',
        },
      },
    ],
  },
];

export const GUIDELINE_UPDATES = [
  {
    id: 'gd-nice-asthma',
    society: 'NICE · BTS · SIGN',
    year: '2025',
    topic: 'Respiratory',
    examRelevance: 'PLAB 1 · MRCP 1',
    examTags: ['PLAB 1', 'MRCP 1'],
    author: 'Dr. Eleanor Finch, FRCP',
    authorRole: 'Consultant Pulmonologist',
    authorAvatar: 'dr2',
    readTime: '6 min read',
    title: 'NG245 Asthma Update: AIR & MART Replace SABA-Only',
    subtitle: 'Unified UK guideline permanently retires standalone salbutamol monotherapy at Step 1',
    summary: 'First major unified UK asthma guideline ends SABA monotherapy for newly diagnosed adults and adolescents.',
    whatChanged: 'Start low-dose ICS/formoterol as-needed (AIR) for mild asthma, then escalate to MART.',
    oldTrap: 'Prescribing standalone salbutamol (SABA) alone at Step 1.',
    sections: [
      {
        id: 'ng-why',
        heading: '1. Why SABA-Only Therapy Was Retired',
        paragraphs: [
          'For decades, Step 1 asthma therapy relied on short-acting beta-agonists (SABA) alone. Population mortality reviews demonstrated that overuse of SABA without anti-inflammatory inhaled corticosteroid (ICS) masks underlying eosinophilic airway inflammation and dramatically raises severe exacerbation and death risk.',
          'In late 2024/2025, NICE, BTS, and SIGN unified their previously conflicting pathways into NG245, adopting a single anti-inflammatory reliever strategy aligned with GINA recommendations.',
        ],
      },
      {
        id: 'ng-diag',
        heading: '2. Updated Objective Diagnostic Sequence',
        paragraphs: [
          'Do not label lifelong asthma on symptoms alone—confirm airway inflammation or variable airflow obstruction before commencing chronic therapy.',
        ],
        bullets: [
          { label: 'First-Line Tests (Adults)', text: 'Offer blood eosinophil count OR fractional exhaled nitric oxide (FeNO ≥ 50 ppb) alongside clinical history.' },
          { label: 'If Negative / Uncertain', text: 'Proceed to spirometry with bronchodilator reversibility (FEV₁ rise ≥ 12% and ≥ 200 mL), followed by peak-flow variability or bronchial challenge.' },
        ],
      },
      {
        id: 'ng-ladder',
        heading: '3. New Stepwise Treatment Ladder vs Legacy Pathway',
        paragraphs: [
          'Notice how formoterol (rapid-onset LABA) combined with budesonide or beclometasone enables a single inhaler for both symptom relief and flare suppression.',
        ],
        table: {
          headers: ['Stage', 'New NG245 Pathway (2025)', 'Legacy Pathway (Avoid on Exam)'],
          rows: [
            ['Initial / Mild', 'Low-dose ICS/formoterol PRN (AIR)', 'SABA alone PRN'],
            ['Persistent Symptoms', 'Low-dose MART (daily + PRN)', 'Fixed low-dose ICS + SABA'],
            ['Uncontrolled on Low MART', 'Moderate-dose MART', 'ICS/LABA + separate SABA'],
            ['Refractory', 'Add LAMA or LTRA (8–12 wk trial) → Specialist', 'High-dose ICS/LABA + SABA'],
          ],
        },
        callout: {
          tone: 'danger',
          title: 'Exam Stem Trap',
          text: 'If a newly diagnosed adult on PLAB 1 / UK MLA has intermittent wheeze twice weekly and FeNO 62 ppb, choose low-dose ICS/formoterol as-needed (AIR)—NOT salbutamol alone.',
        },
      },
      {
        id: 'ng-review',
        heading: '4. Acute Flare & Clinic Review Pearls',
        paragraphs: [
          'Check inhaler technique, adherence, and environmental triggers at every consultation before stepping up doses. Patients requiring ≥ 3 reliever canisters per year warrant immediate clinical reassessment.',
        ],
      },
    ],
  },
  {
    id: 'gd-esc-acs',
    society: 'ESC Guidelines',
    year: '2024–25',
    topic: 'Cardiology',
    examRelevance: 'FCPS · MRCP',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK'],
    author: 'Dr. Kamran Siddiqui, FCPS',
    authorRole: 'Interventional Cardiologist',
    authorAvatar: 'dr3',
    readTime: '6 min read',
    title: 'ESC ACS & Atrial Fibrillation: CHA2DS2-VA Simplification',
    subtitle: 'Sex-neutral anticoagulation scoring and streamlined acute coronary syndrome triage',
    summary: 'Streamlined ACS spectrum framing emphasizes early V4R acquisition and CHA2DS2-VA simplification.',
    whatChanged: 'CHA2DS2-VA drops sex category (Sc) for anticoagulation eligibility decisions.',
    oldTrap: 'Adding an extra point automatically for female sex when choosing OAC.',
    sections: [
      {
        id: 'esc-af',
        heading: '1. Why ESC Removed Sex Category (Sc)',
        paragraphs: [
          'Female sex functions as a risk modifier rather than an independent indication for oral anticoagulation in the absence of other stroke risk factors. To remove clinician confusion and improve non-binary applicability, the 2024–2025 ESC Atrial Fibrillation guideline introduced the sex-neutral CHA₂DS₂-VA score (max 8 points).',
        ],
        table: {
          headers: ['CHA₂DS₂-VA Score', 'Annual Risk Tier', 'ESC Anticoagulation Action'],
          rows: [
            ['0', 'Low', 'No oral anticoagulation (reassess annually)'],
            ['1', 'Moderate', 'Should CONSIDER oral anticoagulation (DOAC preferred)'],
            ['≥ 2', 'Elevated', 'RECOMMEND oral anticoagulation (DOAC first-line)'],
          ],
        },
      },
      {
        id: 'esc-acs',
        heading: '2. Unified Acute Coronary Syndrome (ACS) Framing',
        paragraphs: [
          'Unstable angina, NSTEMI, and STEMI are framed along one continuous diagnostic spectrum requiring immediate 12-lead ECG (<10 min), high-sensitivity troponin (0h/1h or 0h/2h protocol), and right/posterior leads when inferior ischemia or V1–V3 depression appear.',
        ],
        bullets: [
          { label: 'DOAC Preference', text: 'Direct oral anticoagulants (apixaban, rivaroxaban, edoxaban, dabigatran) remain first-line over warfarin EXCEPT in mechanical heart valves or moderate-to-severe mitral stenosis.' },
          { label: 'No Dual Antiplatelet Alone for AF', text: 'Aspirin/clopidogrel does NOT adequately prevent cardioembolic stroke in AF; oral anticoagulation is mandatory when score ≥ 2.' },
        ],
        callout: {
          tone: 'rule',
          title: 'Post-PCI Triple Therapy Window',
          text: 'In AF patients undergoing PCI, limit triple therapy (DOAC + aspirin + clopidogrel) to ≤ 1 week (or up to 1 month if high ischemic risk), then step down to DOAC + clopidogrel for 12 months, followed by DOAC alone.',
        },
      },
      {
        id: 'esc-care',
        heading: '3. AF-CARE Holistic Framework',
        paragraphs: [
          'Management emphasizes Comorbidity control (hypertension, sleep apnea, alcohol, obesity), Avoiding stroke/thromboembolism, Reducing symptoms via rate/rhythm control, and dynamic Evaluation at scheduled follow-up intervals.',
        ],
      },
    ],
  },
  {
    id: 'gd-kdigo-ckd',
    society: 'KDIGO',
    year: '2024',
    topic: 'Renal & Acid-Base',
    examRelevance: 'All Exams',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK', 'PLAB 1'],
    author: 'Dr. Farah Ahmed, FCPS',
    authorRole: 'Nephrology Specialist',
    authorAvatar: 'dr4',
    readTime: '6 min read',
    title: 'KDIGO 2024 CKD Update: SGLT2i Thresholds & Finerenone',
    subtitle: 'Organ-protective pharmacotherapy regardless of diabetes status down to eGFR 20',
    summary: 'Kidney Disease: Improving Global Outcomes broadens organ-protective SGLT2 inhibitors regardless of diabetes status.',
    whatChanged: 'Initiate SGLT2i down to eGFR ≥ 20 mL/min/1.73m² in CKD with albuminuria.',
    oldTrap: 'Stopping SGLT2i solely because of an initial mild eGFR dip (< 30%) after start.',
    sections: [
      {
        id: 'kd-shift',
        heading: '1. Paradigm Shift: Four-Pillar Renal Protection',
        paragraphs: [
          'KDIGO 2024 elevates SGLT2 inhibitors (dapagliflozin, empagliflozin) alongside maximally tolerated RAS blockade (ACEi or ARB) as foundational therapy for adults with CKD and albuminuria—even in the complete absence of type 2 diabetes mellitus.',
        ],
      },
      {
        id: 'kd-matrix',
        heading: '2. eGFR Initiation & Continuation Thresholds',
        paragraphs: [
          'Know both when to START an SGLT2i and the distinct rule for CONTINUING therapy as kidney function gradually declines.',
        ],
        table: {
          headers: ['Drug Class', 'Initiation Threshold', 'Continuation Rule', 'Primary Trap'],
          rows: [
            ['SGLT2 Inhibitor', 'eGFR ≥ 20 (with uACR ≥ 200 or HF)', 'Continue < 20 until dialysis/transplant', 'Do not stop for expected <30% initial dip'],
            ['ACEi / ARB', 'Albuminuria (uACR ≥ 30 mg/g)', 'Monitor Cr & K⁺ within 2–4 weeks', 'Hold only if Cr rises >30% or refractory K⁺'],
            ['Finerenone (nsMRA)', 'T2DM + eGFR ≥ 25 + K⁺ ≤ 4.8', 'Add on top of RASi + SGLT2i', 'Avoid when serum K⁺ > 5.0 at start'],
          ],
        },
      },
      {
        id: 'kd-dip',
        heading: '3. Interpreting the Reversible Hemodynamic eGFR Dip',
        paragraphs: [
          'By restoring tubuloglomerular feedback and constricting the afferent arteriole, SGLT2 inhibitors intentionally reduce intraglomerular hyperfiltration. A modest 10–25% rise in creatinine (dip in eGFR) during weeks 2–4 signals therapeutic mechanism—NOT acute tubular injury—and strongly predicts long-term renal preservation.',
        ],
        callout: {
          tone: 'tip',
          title: 'Sick Day Advice',
          text: 'Advise patients to pause SGLT2 inhibitors temporarily during acute dehydration, vomiting, prolonged fasting, or 3 days pre-operatively to prevent euglycemic diabetic ketoacidosis.',
        },
      },
    ],
  },
  {
    id: 'gd-gold-copd',
    society: 'GOLD',
    year: '2025',
    topic: 'Respiratory',
    examRelevance: 'MRCP · Step 2',
    examTags: ['MRCP 1', 'Step 2 CK', 'PLAB 1'],
    author: 'Dr. Eleanor Finch, FRCP',
    authorRole: 'Consultant Pulmonologist',
    authorAvatar: 'dr2',
    readTime: '5 min read',
    title: 'GOLD 2025 COPD ABE Tool: Group E Dual Bronchodilation',
    subtitle: 'Merging Groups C & D simplifies initial therapy and eosinophil-guided ICS use',
    summary: 'Groups C and D merge into Group E (≥ 2 moderate or ≥ 1 hospitalized exacerbation) simplifying initial therapy.',
    whatChanged: 'Group E starts on LABA + LAMA; add ICS only when blood eosinophils ≥ 300/µL.',
    oldTrap: 'Starting triple therapy (ICS/LABA/LAMA) routinely in low-eosinophil COPD.',
    sections: [
      {
        id: 'gold-abe',
        heading: '1. From ABCD to the Streamlined ABE Assessment',
        paragraphs: [
          'Because prior exacerbation history carries far greater prognostic weight than symptom score alone, GOLD consolidated former Groups C and D into a single high-risk tier: Group E (≥ 2 moderate exacerbations or ≥ 1 exacerbation leading to hospital admission in the past 12 months).',
        ],
        table: {
          headers: ['GOLD Group', 'Exacerbation History', 'Symptom Burden', 'Initial Therapy (2025)'],
          rows: [
            ['Group A', '0–1 (no hospitalization)', 'Low (mMRC 0–1 / CAT < 10)', 'Single bronchodilator (short or long)'],
            ['Group B', '0–1 (no hospitalization)', 'High (mMRC ≥ 2 / CAT ≥ 10)', 'Dual LABA + LAMA'],
            ['Group E', '≥ 2 moderate OR ≥ 1 hospitalized', 'Any', 'Dual LABA + LAMA (+ ICS if eos ≥ 300)'],
          ],
        },
      },
      {
        id: 'gold-eos',
        heading: '2. Blood Eosinophil Cutoffs for Inhaled Steroids',
        paragraphs: [
          'Inhaled corticosteroids carry measurable pneumonia risk in COPD. Restrict ICS addition to patients showing eosinophilic inflammation or concomitant asthma features.',
        ],
        bullets: [
          { label: 'Eosinophils ≥ 300 cells/µL', text: 'Strongly favors initial triple therapy (LABA + LAMA + ICS) in Group E exacerbators.' },
          { label: 'Eosinophils 100–299 cells/µL', text: 'Trial ICS only if exacerbations persist despite compliant dual LABA + LAMA.' },
          { label: 'Eosinophils < 100 cells/µL', text: 'AVOID ICS; evaluate for roflumilast (chronic bronchitis + FEV₁ <50%) or azithromycin prophylaxis.' },
        ],
        callout: {
          tone: 'rule',
          title: 'Mortality-Reducing Interventions',
          text: 'Only smoking cessation, long-term home oxygen (when resting PaO₂ ≤ 55 mmHg / 7.3 kPa), select lung volume reduction, and triple therapy in eosinophilic Group E reduce mortality in COPD.',
        },
      },
    ],
  },
  {
    id: 'gd-bts-ptx',
    society: 'BTS Pleural',
    year: '2024',
    topic: 'Respiratory',
    examRelevance: 'MRCP · PLAB',
    examTags: ['MRCP 1', 'PLAB 1'],
    author: 'Dr. Oliver Hughes, MRCP',
    authorRole: 'Specialty Registrar, London',
    authorAvatar: 'dr1',
    readTime: '5 min read',
    title: 'BTS 2024 Primary Spontaneous Pneumothorax Shift',
    subtitle: 'Symptom-driven conservative management replaces rigid 2 cm rim drainage rules',
    summary: 'Asymptomatic or minimally symptomatic stable patients may undergo conservative observation or ambulatory devices.',
    whatChanged: 'Symptom-driven care replaces strict > 2 cm chest-rim aspiration mandate.',
    oldTrap: 'Inserting a chest drain immediately in a stable, comfortable young adult with PSP.',
    sections: [
      {
        id: 'bts-shift',
        heading: '1. What Changed in the Updated Pleural Guideline',
        paragraphs: [
          'Historically, primary spontaneous pneumothorax (PSP) management pivoted strictly on radiographic size (measuring a > 2 cm interpleural rim at the hilum). Randomized trials showed that conservative observation in asymptomatic, physiologically stable adults achieves non-inferior lung re-expansion with far fewer procedures, shorter hospital stays, and lower recurrence.',
        ],
      },
      {
        id: 'bts-table',
        heading: '2. Clinical Triage Matrix',
        paragraphs: [
          'Always evaluate tension physiology and high-risk characteristics FIRST before considering observation.',
        ],
        table: {
          headers: ['Scenario', 'Recommended First Step', 'Follow-Up / Escalation'],
          rows: [
            ['Tension / Hemodynamic Instability', 'Immediate needle/finger decompression', 'Formal intercostal chest drain'],
            ['PSP — Asymptomatic / Minimal Symptoms', 'Conservative observation regardless of size', 'Outpatient review q2–4d + safety-netting'],
            ['PSP — Significant Dyspnea', 'Ambulatory vent device or needle aspiration', 'Small-bore drain if persistent leak'],
            ['Secondary Pneumothorax (COPD / ILD)', 'More cautious: inpatient O₂ / drain if high risk', 'Early thoracic surgery if persistent leak'],
          ],
        },
        callout: {
          tone: 'danger',
          title: 'Tension Exception Remains Absolute',
          text: 'Hypotension, tracheal deviation, or hypoxia demands immediate decompression—conservative care applies ONLY to comfortable, normoxic, normotensive patients with safe follow-up access.',
        },
      },
      {
        id: 'bts-advice',
        heading: '3. Mandatory Discharge Counseling',
        paragraphs: [
          'Advise complete smoking/vaping cessation (single strongest modifiable recurrence risk), avoid commercial air travel until ≥ 7 days AFTER complete radiographic resolution, and permanent avoidance of scuba diving unless bilateral surgical pleurodesis has been performed.',
        ],
      },
    ],
  },
  {
    id: 'gd-aha-stroke',
    society: 'AHA / ASA',
    year: '2025',
    topic: 'Neurology',
    examRelevance: 'Step 2 · FCPS',
    examTags: ['Step 2 CK', 'FCPS 1', 'MRCP 1'],
    author: 'Dr. Omar Hassan, MD',
    authorRole: 'Neurology Fellow',
    authorAvatar: 'dr3',
    readTime: '6 min read',
    title: 'AHA/ASA Acute Ischemic Stroke: Tenecteplase Adoption',
    subtitle: 'Single-bolus IV tenecteplase streamlines door-to-needle thrombolysis workflows',
    summary: 'Single-bolus IV tenecteplase (0.25 mg/kg) matches alteplase safety with faster door-to-needle workflow.',
    whatChanged: 'Single IV bolus tenecteplase increasingly replaces 60-min alteplase infusion.',
    oldTrap: 'Delaying thrombolysis for MRI when non-contrast CT has already excluded hemorrhage.',
    sections: [
      {
        id: 'aha-tnk',
        heading: '1. Why Tenecteplase (TNK) Is Replacing Alteplase (tPA)',
        paragraphs: [
          'Tenecteplase is a bioengineered tissue plasminogen activator with higher fibrin specificity, greater resistance to plasminogen activator inhibitor-1 (PAI-1), and a longer plasma half-life. That permits a single 5-second IV bolus (0.25 mg/kg, max 25 mg) instead of an initial bolus followed by a 60-minute continuous pump infusion.',
          'Faster drug administration substantially cuts door-to-needle times and eliminates pump transfer delays when moving large-vessel occlusion (LVO) patients to angiography suites or regional thrombectomy centers.',
        ],
      },
      {
        id: 'aha-bp',
        heading: '2. Critical Blood Pressure & Time-Window Cutoffs',
        paragraphs: [
          'Blood pressure ceilings depend strictly on whether the patient receives reperfusion therapy.',
        ],
        table: {
          headers: ['Clinical Scenario', 'BP Threshold to Treat', 'Action'],
          rows: [
            ['Pre-Thrombolysis (TNK / tPA)', '≥ 185/110 mmHg', 'IV labetalol or nicardipine BEFORE bolus'],
            ['Post-Thrombolysis (first 24 hr)', '≥ 180/105 mmHg', 'Maintain strictly < 180/105 mmHg'],
            ['No Thrombolysis (permissive HTN)', '≥ 220/120 mmHg', 'Lower gently by ≤ 15% over 24 hr'],
            ['Hemorrhagic Stroke (ICH)', 'SBP > 150 mmHg', 'Smooth target SBP ~130–140 mmHg'],
          ],
        },
        callout: {
          tone: 'rule',
          title: 'CT First, Never MRI First',
          text: 'Non-contrast CT head immediately excludes hemorrhage and clears the patient for IV thrombolysis within the 4.5-hour window—never wait for MRI or carotid Doppler before administering lytics.',
        },
      },
      {
        id: 'aha-lvo',
        heading: '3. Extended Thrombectomy & Post-Lytic Rules',
        paragraphs: [
          'Perform CT angiography on arrival to detect proximal LVO (ICA, M1 MCA, basilar), eligible for mechanical thrombectomy up to 24 hours with salvageable penumbra on perfusion imaging. Hold aspirin and anticoagulants for 24 hours after thrombolysis until a repeat CT confirms absence of hemorrhagic transformation.',
        ],
      },
    ],
  },
];
