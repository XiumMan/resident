// Comprehensive multi-section Review Articles (10 full articles across all 7 Library topics)

export const LIBRARY_ARTICLES = [
  {
    id: 'art-esc-acs',
    title: 'Right-Sided Leads & Shock Triage in Inferior STEMI',
    subtitle: 'Rapid coronary territory identification, V4R acquisition & preload-preserving management',
    topic: 'Cardiology',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK'],
    journal: 'Eur Heart J Digest',
    author: 'Dr. Kamran Siddiqui, FCPS',
    authorRole: 'Interventional Cardiologist',
    authorAvatar: 'dr3',
    readTime: '6 min read',
    summary: 'Acute STEMI reperfusion windows, RV infarction crystalloid loading, and beta-blocker contraindications.',
    sections: [
      {
        id: 'art-acs-1',
        heading: '1. Clinical Overview & Coronary Dominance',
        paragraphs: [
          'Inferior ST-segment elevation myocardial infarction accounts for roughly 40% of all acute STEMIs and behaves dramatically differently depending on whether the culprit occlusion lies in the proximal right coronary artery (RCA) or the left circumflex (LCx) artery. Identifying proximal RCA involvement within the first five minutes prevents fatal iatrogenic hypotension.',
        ],
      },
      {
        id: 'art-acs-2',
        heading: '2. ECG Territory Differentiation Matrix',
        paragraphs: [
          'Apply these lead ratios on the initial 12-lead ECG before activating the drug trolley.',
        ],
        table: {
          headers: ['ECG Clue', 'Proximal RCA (High RV Risk)', 'Left Circumflex (LCx)'],
          rows: [
            ['Lead III vs Lead II', 'ST elevation III > II', 'ST elevation II ≥ III'],
            ['Reciprocal Lead aVL', 'Deep ST depression (>1 mm)', 'Isoelectric or elevated'],
            ['Lead V1 / V4R', 'V4R ≥ 1 mm elevation (transient)', 'Usually flat; look for V5–V6'],
            ['Conduction Defect', 'AV block / sinus bradycardia common', 'Less frequent AV block'],
          ],
        },
      },
      {
        id: 'art-acs-3',
        heading: '3. Shock Triage & Hemodynamic Resuscitation',
        paragraphs: [
          'Auscultate lung bases immediately alongside JVP inspection. Clear lungs with raised JVP mean the left ventricle is underfilled due to stunned right ventricular output—deliver rapid 250–500 mL isotonic crystalloid boluses and recheck BP. Bilateral basal crackles indicate LV pump failure, requiring cautious diuresis and afterload reduction rather than fluids.',
        ],
        callout: {
          tone: 'danger',
          title: 'Preload Trap',
          text: 'Never administer sublingual nitroglycerin to inferior STEMI patients before checking systolic BP ≥ 100 mmHg, clear lungs, and right-sided V4R lead status.',
        },
      },
      {
        id: 'art-acs-4',
        heading: '4. Reperfusion Windows & Secondary Care',
        paragraphs: [
          'Target first medical contact to primary PCI wire crossing within 90 minutes (120 minutes if inter-hospital transfer is required). If timely PCI is impossible, administer fibrin-specific thrombolysis within 30 minutes of arrival unless contraindicated.',
        ],
      },
    ],
  },
  {
    id: 'art-dissection',
    title: 'Impulse Control First in Acute Aortic Dissection',
    subtitle: 'Stanford A vs B classification, wall shear physics & why beta-blockade precedes vasodilators',
    topic: 'Cardiology',
    examTags: ['Step 2 CK', 'FCPS 1', 'MRCP 1'],
    journal: 'Circulation Clinical Brief',
    author: 'Dr. Maya Lin, MD',
    authorRole: 'Consultant Acute Medicine',
    authorAvatar: 'dr2',
    readTime: '5 min read',
    summary: 'Why beta-blockade must always precede vasodilators to blunt reflex shear stress (dP/dt).',
    sections: [
      {
        id: 'art-dis-1',
        heading: '1. Shear Stress Physics (dP/dt) & Intimal Tear',
        paragraphs: [
          'Acute aortic dissection propagates whenever arterial wall shear stress (change in pressure over time, dP/dt) drives pulsatile blood deeper into the torn aortic media. Classic presentation is sudden-onset "tearing" or "ripping" retrosternal or interscapular chest pain reaching peak severity INSTANTLY (unlike the crescendo build of myocardial infarction).',
        ],
      },
      {
        id: 'art-dis-2',
        heading: '2. Stanford Classification & Management Split',
        paragraphs: [
          'Involvement of the ascending aorta dictates emergent surgical repair versus aggressive medical stabilization.',
        ],
        table: {
          headers: ['Stanford Type', 'Anatomic Extent', 'Classic Complications', 'Primary Management'],
          rows: [
            ['Type A (60%)', 'Involves ascending aorta (with/without arch)', 'Tamponade, AR murmur, RCA MI, stroke', 'IV Beta-Blocker → EMERGENT SURGERY'],
            ['Type B (40%)', 'Descending aorta distal to left subclavian', 'Mesenteric / renal / spinal ischemia', 'Medical BP/HR control (TEVAR if complicated)'],
          ],
        },
      },
      {
        id: 'art-dis-3',
        heading: '3. Exact Sequencing of Anti-Impulse Therapy',
        paragraphs: [
          'Initiate short-acting IV beta-blockade FIRST so you can titrate safely against hypotension and aortic regurgitation.',
        ],
        bullets: [
          { label: 'Step 1 — Rate Control', text: 'IV esmolol (500 mcg/kg load → 50–300 mcg/kg/min) or labetalol targeting HR ≤ 60 bpm.' },
          { label: 'Step 2 — Vasodilator (if SBP > 120)', text: 'Add sodium nitroprusside or nicardipine ONLY after beta-blockade prevents reflex tachycardia.' },
          { label: 'Step 3 — Analgesia', text: 'Administer IV opioids promptly to blunt sympathetic catecholamine surge.' },
        ],
        callout: {
          tone: 'danger',
          title: 'Classic Wrong Answer Choice',
          text: 'Never give thrombolytics/heparin (if ECG shows inferior ST elevation from RCA ostial dissection) and never start nitroprusside BEFORE beta-blockade.',
        },
      },
      {
        id: 'art-dis-4',
        heading: '4. Diagnostic Imaging Selection',
        paragraphs: [
          'If hemodynamically stable, obtain gated CT angiography of the chest/abdomen/pelvis immediately. If unstable (hypotensive or suspected tamponade), perform bedside transesophageal echocardiography (TEE) directly in the resuscitation bay or operating room.',
        ],
      },
    ],
  },
  {
    id: 'art-bts-asthma',
    title: 'Life-Threatening Asthma: Recognizing Silent Chest',
    subtitle: 'Bedside warning cues, ABG traps & IV magnesium escalation sequence',
    topic: 'Respiratory',
    examTags: ['MRCP 1', 'PLAB 1', 'FCPS 1'],
    journal: 'BTS / SIGN Review',
    author: 'Dr. Eleanor Finch, FRCP',
    authorRole: 'Consultant Pulmonologist',
    authorAvatar: 'dr2',
    readTime: '5 min read',
    summary: 'Rapid escalation cues separating severe from life-threatening bronchospasm on call.',
    sections: [
      {
        id: 'art-ba-1',
        heading: '1. Why Wheeze Disappears in the Sickest Patients',
        paragraphs: [
          'Audible wheeze requires turbulent airflow moving past narrowed bronchioles. When bronchospasm and mucus plugging become near-total, airflow drops so low that wheezing vanishes completely—creating the ominous "silent chest". Never mistake a quiet chest for improvement without verifying rising peak flow and improved alertness.',
        ],
      },
      {
        id: 'art-ba-2',
        heading: '2. Rapid Bedside Escalation Triggers',
        paragraphs: [
          'Compare bedside cues during reassessment at 15, 30, and 60 minutes.',
        ],
        bullets: [
          { label: 'Life-Threatening Features', text: 'PEFR < 33%, SpO₂ < 92%, silent chest, cyanosis, feeble respiratory effort, hypotension, arrhythmia, altered sensorium, OR normal PaCO₂ (4.6–6.0 kPa).' },
          { label: 'Near-Fatal Asthma', text: 'Elevated PaCO₂ (> 6.0 kPa) and/or requiring mechanical ventilation with elevated inflation pressures.' },
        ],
      },
      {
        id: 'art-ba-3',
        heading: '3. Adjunct Therapy: IV Magnesium Sulfate',
        paragraphs: [
          'Magnesium blocks calcium-mediated bronchial smooth muscle contraction, adding bronchodilation independently of beta-2 receptors. Administer a single IV dose of 1.2–2 g over 20 minutes after poor initial nebulizer response, monitoring blood pressure and patellar reflexes.',
        ],
        callout: {
          tone: 'tip',
          title: 'Watch Serum Potassium',
          text: 'Continuous nebulized beta-agonists drive K⁺ intracellularly—recheck serum potassium alongside capillary lactate to distinguish beta-agonist lactic acidosis from sepsis.',
        },
      },
      {
        id: 'art-ba-4',
        heading: '4. Airway Safety Notes',
        paragraphs: [
          'Avoid sedating anxiolytics completely. If intubation is unavoidable, pre-treat aggressively and use low respiratory rates with long expiratory times (I:E ratio 1:4–1:5) to prevent fatal auto-PEEP and tension pneumothorax.',
        ],
      },
    ],
  },
  {
    id: 'art-atls-ptx',
    title: 'Needle Decompression Site in Adult Tension Pneumothorax',
    subtitle: 'Chest wall thickness evidence, ATLS 4th–5th ICS update & airway sequencing',
    topic: 'Respiratory',
    examTags: ['Step 2 CK', 'PLAB 1', 'MRCP 1'],
    journal: 'Acute Care Quarterly',
    author: 'Dr. Oliver Hughes, MRCP',
    authorRole: 'Specialty Registrar, London',
    authorAvatar: 'dr1',
    readTime: '5 min read',
    summary: 'Why adult protocols favor the 4th–5th intercostal space anterior axillary line over 2nd ICS MCL.',
    sections: [
      {
        id: 'art-ptx-1',
        heading: '1. Physiology of Obstructive Shock in Tension PTX',
        paragraphs: [
          'A one-way pleural flap allows air to enter the pleural space on inspiration without escaping on expiration. Rising intrathoracic pressure collapses the ipsilateral lung, shifts the mediastinum contralaterally, kinks the superior and inferior vena cava, and drops cardiac output precipitously—culminating in PEA cardiac arrest if untreated.',
        ],
      },
      {
        id: 'art-ptx-2',
        heading: '2. Why ATLS Shifted to the Lateral Site',
        paragraphs: [
          'CT chest wall measurements demonstrated that standard 5 cm angiocatheters frequently fail to penetrate the anterior 2nd intercostal space midclavicular line (MCL) due to pectoral muscle and subcutaneous tissue thickness.',
        ],
        table: {
          headers: ['Patient Group', 'Preferred Decompression Site', 'Follow-Up Step'],
          rows: [
            ['Adult (ATLS 10th Ed.)', '4th–5th ICS anterior axillary line (AAL)', 'Immediate formal chest drain'],
            ['Child (< 12 yrs)', '2nd ICS midclavicular line (MCL)', 'Immediate formal chest drain'],
            ['Arrest / Trauma Bay', 'Finger thoracostomy (4th–5th ICS AAL)', 'Underwater-seal tube post-ROSC'],
          ],
        },
      },
      {
        id: 'art-ptx-3',
        heading: '3. Clinical Diagnosis & Ventilator Trap',
        paragraphs: [
          'Tension pneumothorax is a BEDSIDE diagnosis: hypotension, hypoxia, unilateral absent breath sounds, hyper-resonance, distended neck veins, and contralateral tracheal shift.',
        ],
        callout: {
          tone: 'danger',
          title: 'Two Fatal Exam Errors',
          text: '1) Sending a hypotensive patient for a confirmatory CXR. 2) Initiating positive-pressure endotracheal intubation BEFORE decompressing pleural tension air.',
        },
      },
      {
        id: 'art-ptx-4',
        heading: '4. Triangle of Safety Insertion Landmarks',
        paragraphs: [
          'Place the formal chest drain superior to the rib border (avoiding the neurovascular bundle tucked beneath the rib above) inside the Triangle of Safety: anterior border of latissimus dorsi, lateral border of pectoralis major, and horizontal line at the level of the nipple (5th ICS).',
        ],
      },
    ],
  },
  {
    id: 'art-kdigo-rta',
    title: 'Distal vs Proximal RTA: Bedside Urine pH Framework',
    subtitle: 'Rapid hyperchloremic acidosis diagnostic tree with urine anion gap shortcuts',
    topic: 'Renal & Acid-Base',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK'],
    journal: 'Renal Physiology Briefs',
    author: 'Dr. Farah Ahmed, FCPS',
    authorRole: 'Nephrology Specialist',
    authorAvatar: 'dr4',
    readTime: '6 min read',
    summary: 'Step-by-step mental model for separating Type 1, Type 2, and Type 4 RTA in vignettes.',
    sections: [
      {
        id: 'art-rta-1',
        heading: '1. First Rule: Always Rule Out GI Losses',
        paragraphs: [
          'Normal anion gap (hyperchloremic) metabolic acidosis arises from either extrarenal bicarbonate loss (severe secretory diarrhea, fistula drainage) or impaired renal acid handling (RTA). Calculate the urine anion gap (UAG = UNa + UK − UCl): negative values signify appropriate renal NH₄⁺ excretion (diarrhea), whereas positive values pinpoint renal tubular acidosis.',
        ],
      },
      {
        id: 'art-rta-2',
        heading: '2. Quick Diagnostic Decision Matrix',
        paragraphs: [
          'Check serum potassium first, then spot urine pH obtained during active metabolic acidemia.',
        ],
        table: {
          headers: ['Step', 'Branch Finding', 'Most Likely Diagnosis'],
          rows: [
            ['Serum K⁺ > 5.0', 'Elevated potassium + acidosis', 'Type 4 RTA (hypoaldosteronism)'],
            ['Serum K⁺ < 3.5', 'Urine pH > 5.5 + nephrocalcinosis', 'Type 1 (Distal) RTA'],
            ['Serum K⁺ < 3.5', 'Urine pH < 5.5 + glycosuria/phosphaturia', 'Type 2 (Proximal / Fanconi) RTA'],
          ],
        },
      },
      {
        id: 'art-rta-3',
        heading: '3. High-Yield Systemic Triggers',
        paragraphs: [
          'Connect classic rheumatologic, hematologic, and drug stems directly to the right tubular segment.',
        ],
        bullets: [
          { label: 'Type 1 (Distal)', text: 'Sjögren syndrome, SLE, rheumatoid arthritis, amphotericin B, toluene glue sniffing.' },
          { label: 'Type 2 (Proximal)', text: 'Multiple myeloma (light chains), tenofovir, acetazolamide, ifosfamide, Wilson disease.' },
          { label: 'Type 4 (Hyperkalemic)', text: 'Diabetic hyporeninemic hypoaldosteronism, ACEi/ARBs, NSAIDs, trimethoprim, calcineurin inhibitors.' },
        ],
        callout: {
          tone: 'tip',
          title: 'Stone Chemistry Anchor',
          text: 'Alkaline urine (pH > 5.5) favors calcium phosphate stone crystallization—classic for distal Type 1 RTA.',
        },
      },
      {
        id: 'art-rta-4',
        heading: '4. Practical Alkali Replacement Pearls',
        paragraphs: [
          'In Type 1 RTA, modest potassium citrate restores citrate and stops recurrent nephrolithiasis. In Type 2 RTA, high bicarbonate doses are required because filtered alkali spills rapidly into the urine until proximal transport thresholds saturate.',
        ],
      },
    ],
  },
  {
    id: 'art-hyperk',
    title: 'Hyperkalemia: Membrane Stabilization vs K+ Shifting',
    subtitle: 'Exact onset times, ECG progression & avoiding rebound arrhythmia errors',
    topic: 'Renal & Acid-Base',
    examTags: ['All Exams'],
    journal: 'Nephrology Rounds',
    author: 'Dr. Farah Ahmed, FCPS',
    authorRole: 'Nephrology Specialist',
    authorAvatar: 'dr4',
    readTime: '5 min read',
    summary: 'Sequencing IV calcium, insulin-dextrose, salbutamol, and binders accurately under exam pressure.',
    sections: [
      {
        id: 'art-hk-1',
        heading: '1. Confirm True Hyperkalemia & Grab a 12-Lead ECG',
        paragraphs: [
          'First exclude pseudohyperkalemia caused by prolonged tourniquet application, fist clenching, or in-vitro hemolysis in a delayed transport tube. However, never pause acute stabilization if muscle weakness or ECG changes appear: peaked tented T waves → flattened/absent P waves + PR prolongation → widened QRS → sine wave pattern → VF/asystole.',
        ],
      },
      {
        id: 'art-hk-2',
        heading: '2. Therapeutic Sequence & Onset Table',
        paragraphs: [
          'Pair immediate cardiac protection with intracellular shifts AND definitive total-body potassium elimination.',
        ],
        table: {
          headers: ['Intervention', 'Mechanism', 'Onset', 'Lowers Serum K⁺?'],
          rows: [
            ['IV Calcium Gluconate 10% (10 mL)', 'Raises threshold potential', '1–3 min', 'NO (membrane only)'],
            ['Insulin 10 U + Dextrose 25 g IV', 'Na⁺/K⁺-ATPase intracellular shift', '15–30 min', 'Yes (−0.5 to 1.0 mEq/L)'],
            ['Nebulized Salbutamol 10–20 mg', 'β₂ Na⁺/K⁺-ATPase stimulation', '15–30 min', 'Yes (−0.5 mEq/L)'],
            ['Loop Diuretic / K⁺ Binder / Dialysis', 'Renal or GI K⁺ excretion', 'Hours (HD immediate)', 'Yes (total body removal)'],
          ],
        },
      },
      {
        id: 'art-hk-3',
        heading: '3. Safety Checks After Insulin-Dextrose',
        paragraphs: [
          'Delayed hypoglycemia occurs in up to 15–20% of patients—especially those with advanced CKD where insulin clearance slows. Check capillary glucose hourly for 6 hours and repeat serum K⁺ at 1–2 hours; repeat IV calcium if ECG widening persists.',
        ],
        callout: {
          tone: 'rule',
          title: 'Digoxin Toxicity Note',
          text: 'Historic teaching warned against IV calcium in digoxin-induced hyperkalemia; modern guidance prioritizes digoxin-specific Fab fragments first alongside cautious monitoring.',
        },
      },
      {
        id: 'art-hk-4',
        heading: '4. When to Call Urgent Hemodialysis',
        paragraphs: [
          'Initiate emergent dialysis for refractory hyperkalemia (> 6.5 mmol/L unresponsive to medical shifts), anuric acute kidney injury, tumor lysis syndrome, or severe rhabdomyolysis.',
        ],
      },
    ],
  },
  {
    id: 'art-dka-k',
    title: 'Preventing Arrhythmias During DKA Insulin Initiation',
    subtitle: 'Fluid sequencing, potassium cutoffs & safe transition to subcutaneous basal insulin',
    topic: 'Endocrinology',
    examTags: ['Step 2 CK', 'MRCP 1', 'FCPS 1'],
    journal: 'Endocrine ICU Digest',
    author: 'Dr. Sana Tariq, MD',
    authorRole: 'Internal Medicine Resident',
    authorAvatar: 'dr4',
    readTime: '6 min read',
    summary: 'Exact serum potassium cutoffs before starting IV regular insulin and transitioning to basal insulin.',
    sections: [
      {
        id: 'art-dka-1',
        heading: '1. Confirming DKA & Total-Body Potassium Depletion',
        paragraphs: [
          'DKA is defined by hyperglycemia (> 13.9 mmol/L / 250 mg/dL, except euglycemic SGLT2i DKA), ketonemia (β-hydroxybutyrate ≥ 3.0 mmol/L), and high anion gap metabolic acidosis (pH < 7.3 or HCO₃⁻ < 15 mmol/L). Crucially, osmotic diuresis depletes TOTAL-BODY potassium by 3–5 mEq/kg even when initial serum K⁺ looks normal or elevated due to acidemia and insulin deficiency.',
        ],
      },
      {
        id: 'art-dka-2',
        heading: '2. Serum Potassium Action Tiers',
        paragraphs: [
          'ALWAYS review serum K⁺ before hanging the fixed-rate IV insulin infusion.',
        ],
        table: {
          headers: ['Serum K⁺ (mEq/L)', 'Insulin Action', 'Potassium Action'],
          rows: [
            ['< 3.3', 'HOLD IV INSULIN', 'Give IV KCl 20–40 mEq/hr until ≥ 3.3'],
            ['3.3 – 5.2', 'Start fixed-rate insulin (0.1 U/kg/hr)', 'Add KCl 20–40 mEq per liter of IV fluid'],
            ['> 5.2', 'Start fixed-rate insulin (0.1 U/kg/hr)', 'Withhold KCl; recheck serum K⁺ in 2 hr'],
          ],
        },
        callout: {
          tone: 'danger',
          title: 'Most Dangerous DKA Error',
          text: 'Starting IV insulin when serum K⁺ < 3.3 mEq/L slams extracellular potassium into cells and precipitates lethal ventricular fibrillation or respiratory paralysis.',
        },
      },
      {
        id: 'art-dka-3',
        heading: '3. Dextrose Addition & Resolution Criteria',
        paragraphs: [
          'Blood glucose normalizes hours BEFORE ketoacidosis clears. Add 10% dextrose (125 mL/hr) once glucose drops below 14 mmol/L (250 mg/dL) so insulin can remain running to suppress lipolysis and close the anion gap.',
          'Resolution requires pH > 7.3, serum bicarbonate ≥ 15–18 mmol/L, ketones < 0.6 mmol/L, and normalized anion gap—NOT merely a normal blood sugar reading.',
        ],
      },
      {
        id: 'art-dka-4',
        heading: '4. Basal Insulin Overlap Rule',
        paragraphs: [
          'Administer subcutaneous basal (long-acting) insulin 1–2 hours BEFORE discontinuing the IV insulin infusion to prevent rebound ketoacidosis.',
        ],
      },
    ],
  },
  {
    id: 'art-lateral-medulla',
    title: 'Localizing Lateral Medullary (Wallenberg) Syndromes',
    subtitle: 'Nucleus ambiguus cues, vertebral artery dissection & safe swallow protocols',
    topic: 'Neurology',
    examTags: ['FCPS 1', 'MRCP 1', 'Step 2 CK'],
    journal: 'Neurology Resident Note',
    author: 'Dr. Omar Hassan, MD',
    authorRole: 'Neurology Fellow',
    authorAvatar: 'dr3',
    readTime: '5 min read',
    summary: 'High-yield clinical anchors separating PICA strokes from AICA and midbrain lesions.',
    sections: [
      {
        id: 'art-wm-1',
        heading: '1. Anatomy of the Lateral Medulla',
        paragraphs: [
          'Most Wallenberg strokes arise from occlusion of the intracranial vertebral artery (more common even than isolated PICA occlusion). In young adults with sudden unilateral posterior neck pain, headache, or recent neck manipulation, always screen actively for vertebral artery dissection.',
        ],
      },
      {
        id: 'art-wm-2',
        heading: '2. Neuroanatomic Structure-to-Symptom Map',
        paragraphs: [
          'Every bedside deficit maps crisply onto one injured tract in the dorsolateral medulla.',
        ],
        table: {
          headers: ['Injured Structure', 'Clinical Finding', 'Laterality'],
          rows: [
            ['Nucleus Ambiguus (CN IX, X)', 'Dysphagia, hoarseness, absent gag, hiccups', 'Ipsilateral'],
            ['Descending Sympathetics', 'Horner syndrome (ptosis, miosis, anhidrosis)', 'Ipsilateral'],
            ['Spinal Trigeminal Nucleus (CN V)', 'Facial pain & temperature loss', 'Ipsilateral'],
            ['Spinothalamic Tract', 'Body & limb pain/temperature loss', 'Contralateral'],
            ['Inferior Cerebellar Peduncle', 'Limb ataxia, vertigo, nystagmus', 'Ipsilateral'],
          ],
        },
      },
      {
        id: 'art-wm-3',
        heading: '3. Immediate Ward Safety Rule',
        paragraphs: [
          'Notice what is SPARED: motor strength (corticospinal tract sits ventromedially) and fine touch/vibration (medial lemniscus sits medially). Thus Wallenberg patients may appear deceptively mobile despite catastrophic dysphagia.',
        ],
        callout: {
          tone: 'danger',
          title: 'Nil By Mouth Until Swallow Pass',
          text: 'Keep strictly NPO (even holding oral aspirin!) until formal bedside dysphagia screening confirms airway protection.',
        },
      },
      {
        id: 'art-wm-4',
        heading: '4. Separating PICA from AICA',
        paragraphs: [
          'If the stem adds ipsilateral facial droop (CN VII) or sudden unilateral hearing loss/tinnitus (labyrinthine branch affecting CN VIII), localize upward to the lateral pons (AICA territory).',
        ],
      },
    ],
  },
  {
    id: 'art-hit-bridge',
    title: 'Type II HIT: Stopping Heparin & Choosing Argatroban',
    subtitle: '4Ts scoring, cross-reactivity traps & safe delayed warfarin bridging',
    topic: 'Hematology & ID',
    examTags: ['Step 2 CK', 'MRCP 1', 'FCPS 1'],
    journal: 'Hematology Update',
    author: 'Dr. Zainab Malik, PharmD, MD',
    authorRole: 'Clinical Pharmacologist',
    authorAvatar: 'dr2',
    readTime: '6 min read',
    summary: 'Using the 4Ts score, avoiding LMWH cross-reactivity, and deferring warfarin bridging.',
    sections: [
      {
        id: 'art-hit-1',
        heading: '1. Immune Mechanism & Why HIT Causes Thrombosis',
        paragraphs: [
          'Type II heparin-induced thrombocytopenia (HIT) is a prothrombotic IgG antibody reaction directed against complexes of heparin and platelet factor 4 (PF4). Antibody binding activates platelets violently via FcγRIIA receptors, showering microparticles that trigger both arterial and venous thrombosis while platelets are consumed.',
        ],
      },
      {
        id: 'art-hit-2',
        heading: '2. Rapid 4Ts Pre-Test Probability Score',
        paragraphs: [
          'Do not await anti-PF4 immunoassay results when the 4Ts score indicates intermediate or high probability (≥ 4 points).',
        ],
        table: {
          headers: ['Criterion', '2 Points (High)', 'Key Distinguisher'],
          rows: [
            ['Thrombocytopenia', 'Drop > 50% & nadir ≥ 20k', 'Type I is mild early drop (<30%)'],
            ['Timing', 'Days 5–10 post-exposure', '≤1d if exposed in past 30–100d'],
            ['Thrombosis', 'New proven DVT/PE/arterial clot', 'Or skin necrosis at injection site'],
            ['oTher Causes', 'None apparent', 'Exclude sepsis, DIC, drug toxicity'],
          ],
        },
      },
      {
        id: 'art-hit-3',
        heading: '3. Immediate Drug Switch & Warfarin Bridge Rules',
        paragraphs: [
          'Treat empirically the moment suspicion reaches intermediate/high probability.',
        ],
        bullets: [
          { label: 'Step 1 — Halt ALL Heparin', text: 'Stop unfractionated heparin, LMWH, heparin-coated catheters, and heparin line flushes immediately.' },
          { label: 'Step 2 — Direct Thrombin Inhibitor', text: 'Start IV argatroban (preferred in renal failure; hepatically cleared) or bivalirudin; fondaparinux is an option in stable ward patients.' },
          { label: 'Step 3 — Deferred Warfarin', text: 'Wait until platelets recover > 150,000/mm³ before starting LOW-dose warfarin, overlapping ≥ 5 days until INR stable (prevents protein C depletion → venous limb gangrene).' },
        ],
        callout: {
          tone: 'danger',
          title: 'Two Classic Wrong Choices',
          text: 'NEVER switch to LMWH (near-100% antibody cross-reactivity) and NEVER give prophylactic platelet transfusions unless active life-threatening hemorrhage occurs.',
        },
      },
      {
        id: 'art-hit-4',
        heading: '4. Screening & Duration of Anticoagulation',
        paragraphs: [
          'Obtain bilateral lower-limb compression ultrasound even in asymptomatic patients because silent DVT occurs in ~50% of HIT cases. Anticoagulate for 3 months if thrombosis occurred (4 weeks minimum for isolated HIT).',
        ],
      },
    ],
  },
  {
    id: 'art-nice-sepsis',
    title: 'Neutropenic Sepsis: The Golden 60-Minute Antibiotic Rule',
    subtitle: 'Diagnostic cutoffs, empirical antipseudomonal therapy & penicillin allergy pathways',
    topic: 'Hematology & ID',
    examTags: ['PLAB 1', 'MRCP 1', 'Step 2 CK'],
    journal: 'UK MLA Review Notes',
    author: 'Dr. Tariq Mahmood, MBBS',
    authorRole: 'NHS Acute Medicine Registrar',
    authorAvatar: 'dr1',
    readTime: '5 min read',
    summary: 'Recognizing febrile neutropenia early and hanging first-line antipseudomonal beta-lactam therapy.',
    sections: [
      {
        id: 'art-ns-1',
        heading: '1. Exact Definition & Subtle Presentations',
        paragraphs: [
          'NICE defines neutropenic sepsis as an absolute neutrophil count (ANC) ≤ 0.5 × 10⁹/L in any patient with recent systemic anti-cancer therapy PLUS either a temperature > 38°C OR clinical signs/symptoms of systemic sepsis. Critically, neutropenic patients cannot mount normal pus, induration, or classic lobar consolidation—even a vague chill or rising HR can herald gram-negative shock.',
        ],
      },
      {
        id: 'art-ns-2',
        heading: '2. First-Line Empirical Antibiotic Selection',
        paragraphs: [
          'Every hour of antibiotic delay markedly elevates ICU mortality. Draw two sets of blood cultures (central line + peripheral) quickly, then infuse immediately without waiting for lab neutrophil counts if recent chemo makes neutropenia likely.',
        ],
        table: {
          headers: ['Patient Profile', 'Empirical IV Regimen (≤ 60 min)', 'Clinical Note'],
          rows: [
            ['Standard / No Allergy', 'Piperacillin-Tazobactam 4.5 g IV q6–8h', 'NICE first-line antipseudomonal'],
            ['Non-Severe Penicillin Allergy', 'Cefepime or Ceftazidime IV', 'Safe cross-reactivity profile'],
            ['Severe Anaphylactic Allergy', 'Aztreonam + Vancomycin (or Meropenem per local)', 'Involve microbiology early'],
            ['Suspected Line / MRSA / Shock', 'Add Vancomycin IV', 'Do NOT use routinely upfront'],
          ],
        },
        callout: {
          tone: 'danger',
          title: 'Do NOT Wait for CXR or Cultures',
          text: 'Never postpone hanging IV piperacillin-tazobactam while awaiting chest X-ray, urine dipstick, or blood culture turnaround.',
        },
      },
      {
        id: 'art-ns-3',
        heading: '3. MASCC Risk Stratification & Persistent Fever',
        paragraphs: [
          'Once stable, calculate the MASCC score (low-risk ≥ 21) to identify rare outpatient candidates under oncology protocol. If fever persists beyond 4–5 days despite broad antibacterial coverage, evaluate for invasive fungal infection (chest CT + galactomannan) and consider empirical liposomal amphotericin B or echinocandin.',
        ],
      },
    ],
  },
];
