/**
 * Clinical Decision Support Data
 * 
 * EVIDENCE SOURCES:
 * - JAMA Rational Clinical Examination series
 * - McGee's Evidence-Based Physical Diagnosis
 * - Validated clinical decision rules (Ottawa SAH, Wells, HEART, etc.)
 * 
 * LR VALUES:
 * - All likelihood ratios are from peer-reviewed literature
 * - Where no LR is documented, the field is omitted (not fabricated)
 * - "qualitative: true" marks findings with clinical importance but no quantitative LR
 */

export const clinicalData = {
  chestPain: {
    name: "Chest Pain",
    icon: "Heart",
    primaryObjective: "Rule in/out acute coronary syndrome (ACS), then stratify among other life-threats (PE, dissection, tension pneumothorax)",
    evidence: "JAMA Rational Clinical Examination 2015; Fanaroff et al.",
    diagnoses: [
      { id: 'acs', name: 'ACS/AMI', baseProb: 0.15, severity: 'critical' },
      { id: 'dissection', name: 'Aortic Dissection', baseProb: 0.02, severity: 'critical' },
      { id: 'pe', name: 'Pulmonary Embolism', baseProb: 0.05, severity: 'critical' },
      { id: 'pericarditis', name: 'Pericarditis', baseProb: 0.03, severity: 'moderate' },
      { id: 'pneumothorax', name: 'Pneumothorax', baseProb: 0.02, severity: 'critical' },
      { id: 'msk', name: 'Musculoskeletal', baseProb: 0.30, severity: 'low' },
    ],
    questions: [
      // Tier 1: Life-Threat Identification
      {
        tier: 1,
        category: 'history',
        id: 'bilateral_arm',
        text: "Does the pain radiate to BOTH arms?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 2.6 } } },
        evidence: "LR+ 2.6 for bilateral radiation (JAMA 2015)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'right_arm',
        text: "Does the pain radiate to the RIGHT arm specifically?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 4.5 } } },
        evidence: "LR+ 3.9-5.2 - right arm MORE predictive than left (JAMA 2015)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'diaphoresis',
        text: "Is the patient sweating (diaphoresis)?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 3.5 } } },
        evidence: "LR+ 2.9-4.0 - highest pooled LR+ among symptoms for AMI (JAMA 2015)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'prior_ischemia',
        text: "Is this similar to prior ischemic episodes?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 2.2 } } },
        evidence: "LR+ 2.2 for prior pattern recognition (JAMA 2015)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'tearing_back',
        text: "Did pain start suddenly with tearing quality radiating to back?",
        type: 'yesno',
        effects: { yes: { dissection: { lr: 5.3 } } },
        qualitative: false,
        evidence: "LR+ 5.3 with pulse differential - classic for aortic dissection"
      },
      {
        tier: 1,
        category: 'history',
        id: 'sudden_dyspnea_pleuritic',
        text: "Sudden severe dyspnea with pleuritic pain?",
        type: 'yesno',
        effects: { yes: { pe: { qualitative: 'increases' }, pneumothorax: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Red flag for PE or pneumothorax - no single LR available for combination"
      },
      // Tier 2: Rule-Out Questions
      {
        tier: 2,
        category: 'exam',
        id: 'chest_wall_tenderness',
        text: "Can you reproduce the pain by pressing on the chest wall?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 0.2 } } },
        evidence: "LR- 0.17-0.23 - strong rule-out for ACS (JAMA 2015)"
      },
      {
        tier: 2,
        category: 'history',
        id: 'pleuritic',
        text: "Is the pain pleuritic (worse with breathing)?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 0.19 } } },
        evidence: "LR- 0.19 - pleuritic quality strongly decreases ACS probability (JAMA 2015)"
      },
      {
        tier: 2,
        category: 'history',
        id: 'positional',
        text: "Does the pain change with position?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 0.27 } } },
        evidence: "LR- 0.27 - positional pain less likely cardiac (JAMA 2015)"
      },
      {
        tier: 2,
        category: 'history',
        id: 'sitting_forward',
        text: "Is the pain relieved by sitting forward?",
        type: 'yesno',
        effects: { yes: { pericarditis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic positional relief for pericarditis - highly suggestive but no pooled LR"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'bp_differential',
        text: "Is there >20 mmHg BP difference between arms?",
        type: 'yesno',
        effects: { yes: { dissection: { lr: 5.3 } } },
        evidence: "LR+ 5.3 for aortic dissection"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'pulse_deficit',
        text: "Is there a pulse deficit (asymmetric pulses)?",
        type: 'yesno',
        effects: { yes: { dissection: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Very specific for aortic dissection - presence strongly suggests"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'unilateral_leg_swelling',
        text: "Unilateral leg swelling or calf tenderness?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 2.1 } } },
        evidence: "LR+ 2.1 for DVT signs suggesting PE (Wells criteria)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'absent_breath_sounds',
        text: "Absent breath sounds unilaterally?",
        type: 'yesno',
        effects: { yes: { pneumothorax: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic exam finding for pneumothorax - high specificity"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'tracheal_deviation',
        text: "Tracheal deviation present?",
        type: 'yesno',
        effects: { yes: { pneumothorax: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "EMERGENCY - tension pneumothorax, immediate decompression needed"
      },
      // Tier 3: Risk Stratification
      {
        tier: 3,
        category: 'history',
        id: 'prior_stress_test',
        text: "Prior abnormal stress test?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 3.1 } } },
        evidence: "LR+ 3.1 - prior positive stress test highly specific for CAD"
      },
      {
        tier: 3,
        category: 'history',
        id: 'pad',
        text: "History of peripheral arterial disease?",
        type: 'yesno',
        effects: { yes: { acs: { lr: 2.7 } } },
        evidence: "LR+ 2.7 - PAD indicates widespread atherosclerosis"
      },
    ],
    notUseful: [
      "Traditional CV risk factors (HTN, DM, smoking, hyperlipidemia, family history): all LR+ <2",
      "'Crushing' or 'oppressive' quality of pain: LR+ ~1",
      "Left arm radiation alone (less predictive than right arm or bilateral)",
      "Dyspnea alone, nausea alone: LR ~1"
    ],
    decisionRules: [
      {
        name: "HEART Score",
        description: "History, ECG, Age, Risk factors, Troponin",
        interpretation: "Composite: LR+ 13, LR- 0.20. Score 0-3: low risk (<2% MACE); 4-6: moderate; 7-10: high risk"
      }
    ]
  },

  headache: {
    name: "Headache",
    icon: "Brain",
    primaryObjective: "Identify secondary causes requiring urgent intervention (SAH, meningitis, mass, CVST, GCA)",
    evidence: "Ottawa SAH Rule (Perry et al., JAMA 2013); JAMA Rational Clinical Examination (meningitis)",
    diagnoses: [
      { id: 'sah', name: 'SAH', baseProb: 0.01, severity: 'critical' },
      { id: 'meningitis', name: 'Meningitis', baseProb: 0.02, severity: 'critical' },
      { id: 'gca', name: 'Giant Cell Arteritis', baseProb: 0.01, severity: 'critical' },
      { id: 'cvst', name: 'CVST', baseProb: 0.005, severity: 'critical' },
      { id: 'mass', name: 'Mass/Tumor', baseProb: 0.01, severity: 'high' },
      { id: 'primary', name: 'Primary Headache', baseProb: 0.75, severity: 'low' },
    ],
    questions: [
      // Ottawa SAH Rule
      {
        tier: 1,
        category: 'history',
        id: 'thunderclap',
        text: "Did the headache reach maximum intensity within seconds (thunderclap)?",
        type: 'yesno',
        effects: { yes: { sah: { qualitative: 'increases' } }, no: { sah: { qualitative: 'decreases' } } },
        qualitative: true,
        evidence: "Ottawa SAH Rule criterion - pathognomonic feature. Rule has 100% sensitivity overall."
      },
      {
        tier: 1,
        category: 'history',
        id: 'age_40',
        text: "Is the patient ≥40 years old?",
        type: 'yesno',
        effects: { yes: { sah: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Ottawa SAH Rule criterion - age-related aneurysm risk"
      },
      {
        tier: 1,
        category: 'history',
        id: 'neck_pain_stiffness',
        text: "Neck pain or stiffness?",
        type: 'yesno',
        effects: { yes: { sah: { qualitative: 'increases' }, meningitis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Ottawa SAH Rule criterion - meningismus from blood/infection"
      },
      {
        tier: 1,
        category: 'history',
        id: 'witnessed_loc',
        text: "Witnessed loss of consciousness?",
        type: 'yesno',
        effects: { yes: { sah: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Ottawa SAH Rule criterion - massive ICP surge"
      },
      {
        tier: 1,
        category: 'history',
        id: 'onset_exertion',
        text: "Onset during exertion?",
        type: 'yesno',
        effects: { yes: { sah: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Ottawa SAH Rule criterion - Valsalva can trigger rupture"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'limited_neck_flexion',
        text: "Limited neck flexion on exam?",
        type: 'yesno',
        effects: { yes: { sah: { qualitative: 'increases' }, meningitis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Ottawa SAH Rule criterion - meningeal irritation. Nuchal rigidity 40-60% sensitive."
      },
      // Meningitis
      {
        tier: 2,
        category: 'exam',
        id: 'jolt_accentuation',
        text: "Jolt accentuation positive (head rotation 2-3x/sec worsens headache)?",
        type: 'yesno',
        effects: { yes: { meningitis: { lr: 5.4 } }, no: { meningitis: { lr: 0.42 } } },
        evidence: "LR+ 5.4, LR- 0.42 - best single bedside test for meningitis (JAMA)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'kernig_brudzinski',
        text: "Kernig or Brudzinski sign positive?",
        type: 'yesno',
        effects: { yes: { meningitis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "~5% sensitivity, ~95% specificity - presence strongly suggests, absence does NOT rule out"
      },
      // GCA
      {
        tier: 2,
        category: 'history',
        id: 'jaw_claudication',
        text: "Jaw claudication (pain with chewing)?",
        type: 'yesno',
        effects: { yes: { gca: { lr: 4.2 } } },
        evidence: "LR+ 4.2-7.3 - MOST specific symptom for GCA (Hunder criteria)"
      },
      {
        tier: 2,
        category: 'history',
        id: 'visual_disturbance',
        text: "Visual disturbances (transient vision loss, diplopia)?",
        type: 'yesno',
        effects: { yes: { gca: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "Ophthalmic emergency - can cause permanent blindness within hours-days"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'temporal_artery_abnormal',
        text: "Temporal artery abnormality (tender, nodular, decreased pulse)?",
        type: 'yesno',
        effects: { yes: { gca: { lr: 4.5 } } },
        evidence: "LR+ 4.3-4.6 for temporal artery abnormality"
      },
      // CVST
      {
        tier: 2,
        category: 'history',
        id: 'pregnancy_ocp',
        text: "Pregnancy, postpartum, or OCP use?",
        type: 'yesno',
        effects: { yes: { cvst: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Major risk factors for CVST - hypercoagulable state"
      },
      {
        tier: 2,
        category: 'history',
        id: 'worse_valsalva',
        text: "Headache worse with Valsalva or lying down?",
        type: 'yesno',
        effects: { yes: { cvst: { qualitative: 'increases' }, mass: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Suggests elevated ICP - mass or venous thrombosis"
      },
      // Protective
      {
        tier: 3,
        category: 'history',
        id: 'recurrent_similar',
        text: "≥3 similar headaches over 6+ months?",
        type: 'yesno',
        effects: { yes: { sah: { qualitative: 'decreases' }, primary: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Ottawa SAH Rule exclusion criterion - chronic recurrent pattern decreases SAH probability"
      },
      {
        tier: 3,
        category: 'history',
        id: 'cancer_immunocompromise',
        text: "History of cancer or immunocompromise?",
        type: 'yesno',
        effects: { yes: { mass: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Red flag for metastases, abscess, opportunistic infection"
      },
    ],
    notUseful: [],
    decisionRules: [
      {
        name: "Ottawa SAH Rule",
        description: "Age ≥40, neck pain/stiffness, witnessed LOC, onset during exertion, thunderclap, limited neck flexion",
        interpretation: "100% sensitivity (95% CI 97-100%). ANY positive criterion → requires investigation (CT, consider LP). ALL negative → SAH effectively ruled out."
      }
    ]
  },

  abdominalPain: {
    name: "Abdominal Pain",
    icon: "Activity",
    primaryObjective: "Identify surgical emergencies (obstruction, perforation, appendicitis, ischemia, AAA) from medical conditions",
    evidence: "AAFP systematic reviews; McGee's Evidence-Based Physical Diagnosis",
    diagnoses: [
      { id: 'appendicitis', name: 'Appendicitis', baseProb: 0.08, severity: 'high' },
      { id: 'obstruction', name: 'Bowel Obstruction', baseProb: 0.05, severity: 'critical' },
      { id: 'ectopic', name: 'Ectopic Pregnancy', baseProb: 0.03, severity: 'critical' },
      { id: 'aaa', name: 'AAA', baseProb: 0.01, severity: 'critical' },
      { id: 'mesenteric', name: 'Mesenteric Ischemia', baseProb: 0.01, severity: 'critical' },
      { id: 'biliary', name: 'Biliary Disease', baseProb: 0.10, severity: 'moderate' },
      { id: 'pancreatitis', name: 'Pancreatitis', baseProb: 0.05, severity: 'high' },
      { id: 'renalcolic', name: 'Renal Colic', baseProb: 0.08, severity: 'moderate' },
    ],
    questions: [
      // Surgical emergency screening
      {
        tier: 1,
        category: 'history',
        id: 'passing_gas',
        text: "Is the patient passing gas (flatus)?",
        type: 'yesno',
        effects: { no: { obstruction: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Obstipation (no flatus/stool) has highest PPV for obstruction"
      },
      {
        tier: 1,
        category: 'history',
        id: 'sudden_severe',
        text: "Did the pain come on suddenly and severely (seconds)?",
        type: 'yesno',
        effects: { yes: { aaa: { qualitative: 'increases' }, mesenteric: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Sudden onset suggests vascular event or perforation - surgical red flag"
      },
      {
        tier: 1,
        category: 'history',
        id: 'pain_out_of_proportion',
        text: "Is the pain 'out of proportion' to exam findings?",
        type: 'yesno',
        effects: { yes: { mesenteric: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic sign of mesenteric ischemia - clinical gestalt"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'pulsatile_mass',
        text: "Pulsatile abdominal mass? (DO NOT palpate deeply if suspected)",
        type: 'yesno',
        effects: { yes: { aaa: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "AAA - surgical emergency. Presence highly specific."
      },
      // Appendicitis
      {
        tier: 2,
        category: 'history',
        id: 'pain_migration',
        text: "Did pain START around umbilicus and MOVE to RLQ?",
        type: 'yesno',
        effects: { yes: { appendicitis: { lr: 3.2 } }, no: { appendicitis: { lr: 0.5 } } },
        evidence: "LR+ 3.2, LR- 0.5 - MOST discriminating historical feature (McGee)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'rlq_tenderness',
        text: "RLQ tenderness on exam?",
        type: 'yesno',
        effects: { yes: { appendicitis: { lr: 7.9 } }, no: { appendicitis: { lr: 0.2 } } },
        evidence: "LR+ 7.3-8.5 - highest LR+ among all clinical features for appendicitis"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'rigidity',
        text: "Abdominal rigidity (involuntary guarding)?",
        type: 'yesno',
        effects: { yes: { appendicitis: { lr: 3.8 } } },
        evidence: "LR+ 3.8 - indicates peritoneal irritation"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'rovsing',
        text: "Rovsing sign positive (LLQ palpation → RLQ pain)?",
        type: 'yesno',
        effects: { yes: { appendicitis: { lr: 3.5 } } },
        evidence: "LR+ 3.5 in children - indicates peritoneal irritation"
      },
      // Ectopic
      {
        tier: 2,
        category: 'history',
        id: 'reproductive_age_female',
        text: "Reproductive-age female? (Always test pregnancy!)",
        type: 'yesno',
        effects: { yes: { ectopic: { qualitative: 'increases' } }, no: { ectopic: { lr: 0 } } },
        evidence: "15% of pregnant women with abd pain/vaginal bleeding have ectopic. ALWAYS test."
      },
      {
        tier: 2,
        category: 'exam',
        id: 'cmt',
        text: "Cervical motion tenderness?",
        type: 'yesno',
        effects: { yes: { ectopic: { lr: 4.9 } } },
        evidence: "LR+ 4.9 - most useful physical exam finding for ectopic pregnancy"
      },
      // Biliary
      {
        tier: 2,
        category: 'history',
        id: 'ruq_fatty_meals',
        text: "RUQ pain after fatty meals?",
        type: 'yesno',
        effects: { yes: { biliary: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic biliary colic pattern"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'murphy',
        text: "Murphy's sign positive (RUQ palpation during inspiration → arrest)?",
        type: 'yesno',
        effects: { yes: { biliary: { lr: 3.5 } } },
        evidence: "LR+ 3-4 for cholecystitis when positive"
      },
      // Pancreatitis
      {
        tier: 2,
        category: 'history',
        id: 'epigastric_to_back',
        text: "Epigastric pain radiating straight through to back?",
        type: 'yesno',
        effects: { yes: { pancreatitis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic pattern for pancreatitis - highly suggestive"
      },
      {
        tier: 2,
        category: 'history',
        id: 'alcohol_gallstones',
        text: "History of gallstones or heavy alcohol use?",
        type: 'yesno',
        effects: { yes: { pancreatitis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Most common causes of pancreatitis (>80% of cases)"
      },
      // Renal colic
      {
        tier: 2,
        category: 'history',
        id: 'colicky_flank_groin',
        text: "Colicky flank pain radiating to groin/testicle/labia?",
        type: 'yesno',
        effects: { yes: { renalcolic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic ureteral stone pattern - highly suggestive"
      },
      {
        tier: 2,
        category: 'history',
        id: 'restless',
        text: "Patient unable to find comfortable position (restless)?",
        type: 'yesno',
        effects: { yes: { renalcolic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Distinguishes from surgical abdomen (peritonitis patients stay still)"
      },
    ],
    notUseful: [
      "Anorexia for appendicitis: LR ~1 (commonly taught but POOR predictive value)",
      "Nausea/vomiting alone for appendicitis: LR+ <2",
      "Low-grade fever alone: Non-specific"
    ],
    decisionRules: []
  },

  dyspnea: {
    name: "Dyspnea",
    icon: "Wind",
    primaryObjective: "Rapidly identify life-threats (PE, CHF, tension pneumothorax, cardiac tamponade) from common causes",
    evidence: "JAMA Rational Clinical Examination; Wells criteria meta-analyses",
    diagnoses: [
      { id: 'pe', name: 'Pulmonary Embolism', baseProb: 0.10, severity: 'critical' },
      { id: 'chf', name: 'Heart Failure', baseProb: 0.15, severity: 'high' },
      { id: 'pneumonia', name: 'Pneumonia', baseProb: 0.15, severity: 'moderate' },
      { id: 'copd', name: 'COPD Exacerbation', baseProb: 0.20, severity: 'moderate' },
      { id: 'anxiety', name: 'Anxiety/Hyperventilation', baseProb: 0.10, severity: 'low' },
    ],
    questions: [
      // PE
      {
        tier: 1,
        category: 'history',
        id: 'syncope_dyspnea',
        text: "Syncope with dyspnea?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 2.4 } } },
        evidence: "LR+ 2.4 - suggests massive PE (Wells)"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'shock_hypotension',
        text: "Shock or hypotension?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 4.1 } } },
        evidence: "LR+ 4.1 - massive PE with hemodynamic compromise"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'unilateral_leg_swelling_pe',
        text: "Unilateral leg swelling?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 2.1 } } },
        evidence: "LR+ 2.1 - clinical signs of DVT (Wells criteria: 3 points)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'recent_surgery_immobilization',
        text: "Recent surgery or immobilization?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 1.6 } } },
        evidence: "LR+ 1.6 - Wells criteria (1.5 points)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'active_cancer',
        text: "Active cancer?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 1.7 } } },
        evidence: "LR+ 1.7 - Wells criteria (1 point)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'sudden_onset_dyspnea',
        text: "Sudden onset of dyspnea?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 1.8 } }, no: { pe: { lr: 0.43 } } },
        evidence: "LR+ 1.8, LR- 0.43 if absent - characteristic of PE"
      },
      {
        tier: 1,
        category: 'history',
        id: 'hemoptysis',
        text: "Hemoptysis?",
        type: 'yesno',
        effects: { yes: { pe: { lr: 1.6 } } },
        evidence: "LR+ 1.6 - pulmonary infarction (Wells criteria: 1 point)"
      },
      // CHF
      {
        tier: 2,
        category: 'history',
        id: 'orthopnea',
        text: "Orthopnea (dyspnea lying flat)?",
        type: 'yesno',
        effects: { yes: { chf: { lr: 2.2 } } },
        evidence: "LR+ 2.2 - elevated filling pressures"
      },
      {
        tier: 2,
        category: 'history',
        id: 'pnd',
        text: "Paroxysmal nocturnal dyspnea?",
        type: 'yesno',
        effects: { yes: { chf: { lr: 2.6 } } },
        evidence: "LR+ 2.6 - left heart failure"
      },
      {
        tier: 2,
        category: 'history',
        id: 'chf_history',
        text: "History of CHF?",
        type: 'yesno',
        effects: { yes: { chf: { lr: 5.8 } } },
        evidence: "LR+ 5.8 - prior diagnosis strongly predictive"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'peripheral_edema',
        text: "Peripheral edema?",
        type: 'yesno',
        effects: { yes: { chf: { lr: 2.3 } } },
        evidence: "LR+ 2.3 - volume overload"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'elevated_jvp',
        text: "Elevated JVP (>3cm above sternal angle)?",
        type: 'yesno',
        effects: { yes: { chf: { lr: 5.1 } } },
        evidence: "LR+ 5.1 - most useful bedside sign for CHF (JAMA)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 's3_gallop',
        text: "S3 gallop present?",
        type: 'yesno',
        effects: { yes: { chf: { lr: 11.0 } } },
        evidence: "LR+ 11 - highly specific but hard to hear (JAMA)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'abdominojugular',
        text: "Abdominojugular reflux positive?",
        type: 'yesno',
        effects: { yes: { chf: { lr: 6.7 } } },
        evidence: "LR+ 6.7 - elevated filling pressures"
      },
      // Pneumonia
      {
        tier: 2,
        category: 'exam',
        id: 'asymmetric_chest',
        text: "Asymmetric chest expansion?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 44.0 } } },
        evidence: "LR+ 44 - most specific single sign for consolidation (100% specificity)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'egophony',
        text: "Egophony ('E' → 'A')?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 4.1 } } },
        evidence: "LR+ 4.1 - consolidation, highly specific"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'dullness_percussion',
        text: "Dullness to percussion?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 4.3 } } },
        evidence: "LR+ 4.3 - effusion or consolidation"
      },
      // COPD
      {
        tier: 2,
        category: 'history',
        id: 'copd_history',
        text: "Known COPD history?",
        type: 'yesno',
        effects: { yes: { copd: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Prior diagnosis increases pretest probability"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'pursed_lip',
        text: "Pursed-lip breathing?",
        type: 'yesno',
        effects: { yes: { copd: { lr: 5.0 } } },
        evidence: "LR+ 5.0 - characteristic COPD sign"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'wheezing',
        text: "Wheezing present?",
        type: 'yesno',
        effects: { yes: { copd: { lr: 2.8 } } },
        evidence: "LR+ 2.8 - bronchospasm, non-specific"
      },
    ],
    notUseful: [
      "Absence of dyspnea: LR- 0.52 for PE (modest, doesn't rule out)",
      "Absence of tachypnea: LR- 0.56 for PE"
    ],
    decisionRules: [
      {
        name: "Wells Criteria for PE",
        description: "DVT signs (3 pts), PE most likely (3), HR>100 (1.5), immobilization/surgery (1.5), prior DVT/PE (1.5), hemoptysis (1), malignancy (1)",
        interpretation: "PE likely if >4 points. Low probability + negative D-dimer can rule out PE."
      },
      {
        name: "BNP for CHF",
        description: "B-type natriuretic peptide lab test",
        interpretation: "BNP <100 pg/mL: LR- 0.05 (effectively rules out CHF). BNP >500 pg/mL: LR+ 5.5."
      }
    ]
  },

  vertigo: {
    name: "Dizziness/Vertigo",
    icon: "Activity",
    primaryObjective: "Distinguish central (stroke, posterior fossa lesion) from peripheral (BPPV, vestibular neuritis) causes",
    evidence: "HINTS exam validation (Kattah et al., Stroke 2009); GRACE-3 guidelines",
    diagnoses: [
      { id: 'stroke', name: 'Posterior Circulation Stroke', baseProb: 0.05, severity: 'critical' },
      { id: 'vestibular_neuritis', name: 'Vestibular Neuritis', baseProb: 0.25, severity: 'low' },
      { id: 'bppv', name: 'BPPV', baseProb: 0.30, severity: 'low' },
      { id: 'menieres', name: "Meniere's Disease", baseProb: 0.05, severity: 'moderate' },
      { id: 'orthostatic', name: 'Orthostatic/Cardiac', baseProb: 0.15, severity: 'moderate' },
    ],
    questions: [
      // Define syndrome first
      {
        tier: 1,
        category: 'history',
        id: 'episodic_seconds',
        text: "Episodic vertigo lasting seconds, triggered by position change?",
        type: 'yesno',
        effects: { yes: { bppv: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic BPPV pattern - most common cause of vertigo"
      },
      {
        tier: 1,
        category: 'history',
        id: 'continuous_days',
        text: "Continuous vertigo for days with acute onset (Acute Vestibular Syndrome)?",
        type: 'yesno',
        effects: { yes: { vestibular_neuritis: { qualitative: 'increases' }, stroke: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "AVS pattern - could be vestibular neuritis OR stroke. Requires HINTS exam."
      },
      {
        tier: 1,
        category: 'history',
        id: 'presyncope_standing',
        text: "Lightheadedness/presyncope with standing or exertion?",
        type: 'yesno',
        effects: { yes: { orthostatic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Suggests orthostatic or cardiac cause, not vestibular"
      },
      // HINTS exam for AVS
      {
        tier: 2,
        category: 'exam',
        id: 'head_impulse_normal',
        text: "Head Impulse test NORMAL (no corrective saccade)?",
        type: 'yesno',
        effects: { yes: { stroke: { qualitative: 'increases' } }, no: { vestibular_neuritis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "HINTS: Normal HIT = CENTRAL concern. Abnormal (catch-up saccade) = peripheral."
      },
      {
        tier: 2,
        category: 'exam',
        id: 'direction_changing_nystagmus',
        text: "Direction-changing, vertical, or purely rotatory nystagmus?",
        type: 'yesno',
        effects: { yes: { stroke: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "HINTS: Central nystagmus patterns. Peripheral = horizontal, unidirectional."
      },
      {
        tier: 2,
        category: 'exam',
        id: 'test_of_skew',
        text: "Test of Skew positive (vertical ocular misalignment)?",
        type: 'yesno',
        effects: { yes: { stroke: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "HINTS: Skew deviation = CENTRAL"
      },
      {
        tier: 2,
        category: 'history',
        id: 'new_hearing_loss',
        text: "New hearing loss?",
        type: 'yesno',
        effects: { yes: { stroke: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "HINTS-Plus: hearing loss suggests AICA stroke (labyrinthine artery)"
      },
      // Central red flags
      {
        tier: 2,
        category: 'history',
        id: 'focal_neuro_vertigo',
        text: "Any focal neurologic symptoms (weakness, numbness, diplopia, dysarthria)?",
        type: 'yesno',
        effects: { yes: { stroke: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Focal deficits = central cause"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'severe_gait_ataxia',
        text: "Severe gait ataxia (cannot walk at all)?",
        type: 'yesno',
        effects: { yes: { stroke: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Cerebellar involvement - severe ataxia suggests stroke"
      },
      {
        tier: 2,
        category: 'history',
        id: 'severe_headache_vertigo',
        text: "Severe headache with vertigo?",
        type: 'yesno',
        effects: { yes: { stroke: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Cerebellar hemorrhage, dissection concern"
      },
      // BPPV
      {
        tier: 3,
        category: 'exam',
        id: 'dix_hallpike_positive',
        text: "Dix-Hallpike positive (rotatory/upbeat nystagmus with latency, fatigues)?",
        type: 'yesno',
        effects: { yes: { bppv: { qualitative: 'diagnostic' } } },
        qualitative: true,
        evidence: "Diagnostic for posterior canal BPPV - 5-20s latency, fatigues within 60s"
      },
    ],
    notUseful: [
      "CT head for posterior circulation stroke: only 29% sensitivity",
      "Early MRI (<48h) misses 20% of posterior circulation strokes"
    ],
    decisionRules: [
      {
        name: "HINTS Exam",
        description: "Head Impulse, Nystagmus, Test of Skew",
        interpretation: "For AVS: ALL three peripheral → vestibular neuritis. ANY ONE central finding → concerning for stroke. 96-100% sensitivity - BETTER than early MRI. LR- 0.04 if all peripheral."
      }
    ]
  },

  palpitations: {
    name: "Palpitations",
    icon: "Heart",
    primaryObjective: "Distinguish cardiac arrhythmias (potentially dangerous) from benign/psychiatric causes",
    evidence: "JAMA Rational Clinical Examination 2009; Thavendiranathan et al.",
    diagnoses: [
      { id: 'cardiac', name: 'Cardiac Arrhythmia', baseProb: 0.39, severity: 'high' },
      { id: 'avnrt', name: 'AVNRT (SVT)', baseProb: 0.10, severity: 'moderate' },
      { id: 'afib', name: 'Atrial Fibrillation', baseProb: 0.08, severity: 'moderate' },
      { id: 'benign', name: 'Benign/Ectopy', baseProb: 0.25, severity: 'low' },
      { id: 'psychiatric', name: 'Anxiety/Psychiatric', baseProb: 0.18, severity: 'low' },
    ],
    questions: [
      // Tier 1: Red flags
      {
        tier: 1,
        category: 'history',
        id: 'cardiac_disease_history',
        text: "History of known cardiac disease?",
        type: 'yesno',
        effects: { yes: { cardiac: { lr: 2.03 } } },
        evidence: "LR+ 2.03 - higher risk of serious arrhythmia (JAMA 2009)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'palpitations_exertion',
        text: "Palpitations with exertion?",
        type: 'yesno',
        effects: { yes: { cardiac: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Concerning for structural heart disease or dangerous arrhythmia"
      },
      {
        tier: 1,
        category: 'history',
        id: 'syncope_with_palpitations',
        text: "Associated syncope or near-syncope?",
        type: 'yesno',
        effects: { yes: { cardiac: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Hemodynamically significant arrhythmia - high risk"
      },
      {
        tier: 1,
        category: 'history',
        id: 'family_sudden_death',
        text: "Family history of sudden death or arrhythmia?",
        type: 'yesno',
        effects: { yes: { cardiac: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Long QT, Brugada, HCM, ARVD - high risk conditions"
      },
      {
        tier: 1,
        category: 'history',
        id: 'palpitations_at_work',
        text: "Palpitations occur at work?",
        type: 'yesno',
        effects: { yes: { cardiac: { lr: 2.17 } } },
        evidence: "LR+ 2.17 - associated with cardiac cause (JAMA 2009)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'palpitations_affect_sleep',
        text: "Palpitations affect sleep?",
        type: 'yesno',
        effects: { yes: { cardiac: { lr: 2.29 } } },
        evidence: "LR+ 2.29 - associated with cardiac cause (JAMA 2009)"
      },
      // Tier 2: Characterization
      {
        tier: 2,
        category: 'history',
        id: 'rapid_pounding_neck',
        text: "Regular rapid pounding sensation in the neck?",
        type: 'yesno',
        effects: { yes: { avnrt: { lr: 177 } } },
        evidence: "LR+ 177 - HIGHLY specific for AVNRT (JAMA 2009)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'visible_neck_pulsations',
        text: "Visible neck pulsations (JVP)?",
        type: 'yesno',
        effects: { yes: { avnrt: { lr: 2.7 } } },
        evidence: "LR+ 2.7 - 'Frog sign' cannon A waves in AVNRT"
      },
      {
        tier: 2,
        category: 'history',
        id: 'abrupt_onset_offset',
        text: "Abrupt onset and offset (like a switch)?",
        type: 'yesno',
        effects: { yes: { avnrt: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "SVT typically starts/stops suddenly vs gradual sinus tachycardia"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'irregular_pulse',
        text: "Irregular pulse on exam?",
        type: 'yesno',
        effects: { yes: { afib: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Atrial fibrillation or frequent ectopy"
      },
      // Tier 3: Rule-out
      {
        tier: 3,
        category: 'history',
        id: 'panic_disorder_history',
        text: "History of panic disorder?",
        type: 'yesno',
        effects: { yes: { cardiac: { lr: 0.26 } } },
        evidence: "LR- 0.26 - more likely psychiatric. BUT 13% with psych symptoms still have cardiac cause."
      },
      {
        tier: 3,
        category: 'history',
        id: 'duration_less_5min',
        text: "Palpitations lasting <5 minutes?",
        type: 'yesno',
        effects: { yes: { cardiac: { lr: 0.38 } } },
        evidence: "LR- 0.38 - less likely cardiac cause"
      },
    ],
    notUseful: [],
    decisionRules: []
  },

  jointPain: {
    name: "Acute Joint Pain",
    icon: "Activity",
    primaryObjective: "Identify septic arthritis (joint emergency requiring urgent drainage)",
    evidence: "JAMA Rational Clinical Examination 2007; Carpenter et al. 2011",
    diagnoses: [
      { id: 'septic', name: 'Septic Arthritis', baseProb: 0.27, severity: 'critical' },
      { id: 'gout', name: 'Gout', baseProb: 0.20, severity: 'moderate' },
      { id: 'pseudogout', name: 'Pseudogout (CPPD)', baseProb: 0.10, severity: 'moderate' },
      { id: 'gonococcal', name: 'Gonococcal Arthritis', baseProb: 0.05, severity: 'high' },
      { id: 'trauma', name: 'Traumatic/OA Flare', baseProb: 0.20, severity: 'low' },
    ],
    questions: [
      {
        tier: 1,
        category: 'history',
        id: 'recent_joint_surgery',
        text: "Recent joint surgery?",
        type: 'yesno',
        effects: { yes: { septic: { lr: 6.9 } } },
        evidence: "LR+ 6.9 - major risk factor for septic arthritis (JAMA 2007)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'skin_infection_prosthetic',
        text: "Skin infection overlying a prosthetic joint?",
        type: 'yesno',
        effects: { yes: { septic: { lr: 15.0 } } },
        evidence: "LR+ 15.0 - very high risk (JAMA 2007)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'joint_prosthesis',
        text: "Joint prosthesis present?",
        type: 'yesno',
        effects: { yes: { septic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Higher risk, may present atypically"
      },
      {
        tier: 1,
        category: 'history',
        id: 'ivdu_joint',
        text: "IV drug use?",
        type: 'yesno',
        effects: { yes: { septic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Increased septic arthritis risk - no specific LR"
      },
      {
        tier: 2,
        category: 'history',
        id: 'sexually_active_young',
        text: "Sexually active young adult?",
        type: 'yesno',
        effects: { yes: { gonococcal: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Gonococcal arthritis - migratory, pustules, tenosynovitis"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'monoarticular',
        text: "Single joint involved (monoarticular)?",
        type: 'yesno',
        effects: { yes: { septic: { qualitative: 'increases' }, gout: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic for septic arthritis and crystal arthropathies"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'first_mtp',
        text: "First MTP joint (big toe) involved?",
        type: 'yesno',
        effects: { yes: { gout: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Podagra - classic gout location"
      },
      {
        tier: 2,
        category: 'history',
        id: 'prior_gout',
        text: "History of gout?",
        type: 'yesno',
        effects: { yes: { gout: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Recurrent gout common"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'severe_pain_passive_rom',
        text: "Severe pain with passive ROM?",
        type: 'yesno',
        effects: { yes: { septic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Septic arthritis typically exquisitely tender"
      },
    ],
    notUseful: [
      "Absence of fever: LR- ~0.6 - fever only 57% sensitive, CANNOT rule out septic arthritis",
      "Normal serum WBC: LR+ 1.7 - not helpful",
      "Normal ESR: LR+ 0.84 - not helpful acutely",
      "Normal CRP: insufficient data to rule out"
    ],
    decisionRules: [
      {
        name: "Synovial WBC Count (Gold Standard)",
        description: "Arthrocentesis required when septic arthritis suspected",
        interpretation: "<25,000/µL: LR 0.32 (rules against but doesn't exclude). 50-100k: LR+ 3.59. >100,000/µL: LR+ ∞ (essentially diagnostic). Also check Gram stain, culture, crystals."
      }
    ]
  },

  giBleed: {
    name: "GI Bleeding",
    icon: "Activity",
    primaryObjective: "Identify source (upper vs lower), assess severity, risk stratify",
    evidence: "JAMA Rational Clinical Examination 2012; Glasgow-Blatchford Score",
    diagnoses: [
      { id: 'ugib', name: 'Upper GI Bleeding', baseProb: 0.60, severity: 'high' },
      { id: 'lgib', name: 'Lower GI Bleeding', baseProb: 0.35, severity: 'moderate' },
      { id: 'severe', name: 'Severe Bleeding (any source)', baseProb: 0.20, severity: 'critical' },
    ],
    questions: [
      {
        tier: 1,
        category: 'history',
        id: 'hematemesis',
        text: "Hematemesis (vomiting blood) or coffee-ground emesis?",
        type: 'yesno',
        effects: { yes: { ugib: { qualitative: 'diagnostic' } } },
        qualitative: true,
        evidence: "Confirms upper GI bleeding"
      },
      {
        tier: 1,
        category: 'history',
        id: 'melena_history',
        text: "Melena (black, tarry stools) on history?",
        type: 'yesno',
        effects: { yes: { ugib: { lr: 5.5 } } },
        evidence: "LR+ 5.1-5.9 - strongly suggests UGIB (JAMA 2012)"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'melanotic_stool_exam',
        text: "Melanotic stool on rectal exam?",
        type: 'yesno',
        effects: { yes: { ugib: { lr: 25.0 } } },
        evidence: "LR+ 25 - very strong indicator of UGIB (JAMA 2012)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'blood_clots_stool',
        text: "Blood clots in stool?",
        type: 'yesno',
        effects: { yes: { ugib: { lr: 0.05 } } },
        evidence: "LR- 0.05 - makes UGIB very unlikely (strongly suggests LGIB)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'syncope_gib',
        text: "Syncope on presentation?",
        type: 'yesno',
        effects: { yes: { severe: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "High risk - severe bleeding"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'tachycardia_gib',
        text: "Tachycardia (HR >100)?",
        type: 'yesno',
        effects: { yes: { severe: { lr: 4.9 } } },
        evidence: "LR+ 4.9 for severe bleeding"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'hypotension_gib',
        text: "Hypotension (SBP <100)?",
        type: 'yesno',
        effects: { yes: { severe: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Severe/massive bleeding - high risk"
      },
      {
        tier: 2,
        category: 'history',
        id: 'liver_disease',
        text: "History of liver disease/cirrhosis?",
        type: 'yesno',
        effects: { yes: { ugib: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Varices more likely - Glasgow-Blatchford (+2 points)"
      },
      {
        tier: 2,
        category: 'history',
        id: 'nsaid_aspirin_use',
        text: "NSAID or aspirin use?",
        type: 'yesno',
        effects: { yes: { ugib: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Peptic ulcer risk factor"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'stigmata_liver_disease',
        text: "Signs of chronic liver disease (spider angiomata, ascites, jaundice)?",
        type: 'yesno',
        effects: { yes: { ugib: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Variceal bleeding more likely"
      },
    ],
    notUseful: [],
    decisionRules: [
      {
        name: "Glasgow-Blatchford Score",
        description: "Pre-endoscopy risk stratification using BUN, Hgb, SBP, pulse, melena, syncope, liver disease, heart failure",
        interpretation: "Score 0-1: Very low risk, consider outpatient. Score ≥6: >50% need intervention. Higher scores = higher mortality, transfusion, intervention risk."
      },
      {
        name: "BUN:Creatinine Ratio",
        description: "Lab marker for upper vs lower GI bleeding",
        interpretation: "BUN:Cr >30: LR+ 7.5 for UGIB (blood digested in upper GI tract)"
      }
    ]
  },

  alteredMentalStatus: {
    name: "Altered Mental Status",
    icon: "Brain",
    primaryObjective: "Distinguish delirium (acute, reversible) from dementia (chronic); identify life-threatening causes",
    evidence: "DSM-5; Confusion Assessment Method (CAM) validation studies",
    diagnoses: [
      { id: 'delirium', name: 'Delirium', baseProb: 0.25, severity: 'high' },
      { id: 'infection', name: 'Infection/Sepsis', baseProb: 0.35, severity: 'critical' },
      { id: 'metabolic', name: 'Metabolic (glucose, lytes, uremia)', baseProb: 0.15, severity: 'high' },
      { id: 'drugs', name: 'Drug/Toxicologic', baseProb: 0.15, severity: 'high' },
      { id: 'structural', name: 'Structural (stroke, SDH)', baseProb: 0.05, severity: 'critical' },
      { id: 'dementia', name: 'Dementia (baseline)', baseProb: 0.15, severity: 'moderate' },
    ],
    questions: [
      {
        tier: 1,
        category: 'history',
        id: 'acute_onset',
        text: "Acute onset (hours to days)?",
        type: 'yesno',
        effects: { yes: { delirium: { qualitative: 'increases' } }, no: { dementia: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Acute = delirium (emergency). Chronic (months-years) = dementia. CAM criterion #1."
      },
      {
        tier: 1,
        category: 'history',
        id: 'fluctuating_course',
        text: "Fluctuating course (waxing and waning)?",
        type: 'yesno',
        effects: { yes: { delirium: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "CAM criterion #1 - hallmark of delirium"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'inattention',
        text: "Inattention (can't spell WORLD backward, poor digit span)?",
        type: 'yesno',
        effects: { yes: { delirium: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "CAM criterion #2 - CORE feature of delirium. Usually preserved early in dementia."
      },
      {
        tier: 1,
        category: 'history',
        id: 'new_medications',
        text: "New medications or recent changes?",
        type: 'yesno',
        effects: { yes: { drugs: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Drug-induced delirium extremely common in elderly"
      },
      {
        tier: 1,
        category: 'history',
        id: 'fever_infection_signs',
        text: "Fever or signs of infection?",
        type: 'yesno',
        effects: { yes: { infection: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Infection is MOST common delirium cause (30-40%)"
      },
      {
        tier: 2,
        category: 'history',
        id: 'recent_fall_trauma',
        text: "Recent fall or head trauma?",
        type: 'yesno',
        effects: { yes: { structural: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Subdural hematoma, especially on anticoagulation"
      },
      {
        tier: 2,
        category: 'history',
        id: 'diabetes',
        text: "History of diabetes?",
        type: 'yesno',
        effects: { yes: { metabolic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Hypoglycemia - rapidly reversible. Check glucose IMMEDIATELY."
      },
      {
        tier: 2,
        category: 'history',
        id: 'alcohol_use',
        text: "History of alcohol use?",
        type: 'yesno',
        effects: { yes: { drugs: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Withdrawal or Wernicke encephalopathy"
      },
      {
        tier: 2,
        category: 'history',
        id: 'liver_disease_ams',
        text: "History of liver disease?",
        type: 'yesno',
        effects: { yes: { metabolic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Hepatic encephalopathy"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'asterixis',
        text: "Asterixis (liver flap) present?",
        type: 'yesno',
        effects: { yes: { metabolic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Hepatic or metabolic encephalopathy"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'focal_deficits',
        text: "Focal neurologic deficits?",
        type: 'yesno',
        effects: { yes: { structural: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Stroke, mass, structural lesion → imaging indicated"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'nystagmus_ataxia',
        text: "Nystagmus + ataxia?",
        type: 'yesno',
        effects: { yes: { drugs: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Wernicke encephalopathy triad (only 10% have full triad). Give thiamine BEFORE glucose."
      },
    ],
    notUseful: [],
    decisionRules: [
      {
        name: "Confusion Assessment Method (CAM)",
        description: "Features: (1) Acute onset + fluctuating, (2) Inattention, (3) Disorganized thinking, (4) Altered consciousness",
        interpretation: "Delirium diagnosis requires #1 AND #2 AND (either #3 OR #4). CAM-ICU available for nonverbal/intubated patients."
      }
    ]
  },

  stroke: {
    name: "Focal Weakness (Stroke)",
    icon: "Brain",
    primaryObjective: "Rapidly identify stroke for time-sensitive treatment (tPA window, thrombectomy)",
    evidence: "NIHSS; BE-FAST; Cincinnati Prehospital Stroke Scale",
    diagnoses: [
      { id: 'ischemic', name: 'Ischemic Stroke', baseProb: 0.70, severity: 'critical' },
      { id: 'hemorrhagic', name: 'Hemorrhagic Stroke', baseProb: 0.15, severity: 'critical' },
      { id: 'mimic', name: 'Stroke Mimic', baseProb: 0.15, severity: 'moderate' },
    ],
    questions: [
      {
        tier: 1,
        category: 'exam',
        id: 'facial_droop',
        text: "Facial droop (ask to smile)?",
        type: 'yesno',
        effects: { yes: { ischemic: { qualitative: 'increases' }, hemorrhagic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Cincinnati/BE-FAST criterion"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'arm_drift',
        text: "Arm drift (hold arms out, eyes closed)?",
        type: 'yesno',
        effects: { yes: { ischemic: { qualitative: 'increases' }, hemorrhagic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Cincinnati/BE-FAST criterion"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'speech_abnormality',
        text: "Speech abnormality (slurred or inappropriate)?",
        type: 'yesno',
        effects: { yes: { ischemic: { qualitative: 'increases' }, hemorrhagic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Cincinnati/BE-FAST criterion. 1 abnormal: >70% stroke probability. 3 abnormal: >85%."
      },
      {
        tier: 1,
        category: 'history',
        id: 'time_last_known_well',
        text: "Last known well within 24 hours?",
        type: 'yesno',
        effects: { yes: { ischemic: { qualitative: 'treatment_eligible' } } },
        qualitative: true,
        evidence: "Critical for tPA (4.5h) and thrombectomy (up to 24h for some patients)"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'balance_problems',
        text: "Sudden loss of balance/coordination?",
        type: 'yesno',
        effects: { yes: { ischemic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "BE-FAST 'B' - posterior circulation stroke"
      },
      {
        tier: 1,
        category: 'history',
        id: 'vision_changes',
        text: "Sudden vision changes or diplopia?",
        type: 'yesno',
        effects: { yes: { ischemic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "BE-FAST 'E' - posterior circulation"
      },
      {
        tier: 2,
        category: 'history',
        id: 'severe_headache_stroke',
        text: "Severe headache?",
        type: 'yesno',
        effects: { yes: { hemorrhagic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "More common in hemorrhagic stroke"
      },
      {
        tier: 2,
        category: 'history',
        id: 'vomiting_stroke',
        text: "Vomiting?",
        type: 'yesno',
        effects: { yes: { hemorrhagic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "More common in hemorrhagic stroke"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'severely_elevated_bp',
        text: "Severely elevated blood pressure?",
        type: 'yesno',
        effects: { yes: { hemorrhagic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Often severely elevated in hemorrhagic stroke"
      },
      {
        tier: 2,
        category: 'history',
        id: 'anticoagulation',
        text: "On anticoagulation (warfarin, DOAC)?",
        type: 'yesno',
        effects: { yes: { hemorrhagic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Higher hemorrhage risk, consider reversal"
      },
      // Mimics
      {
        tier: 3,
        category: 'history',
        id: 'witnessed_seizure',
        text: "Witnessed seizure before symptoms?",
        type: 'yesno',
        effects: { yes: { mimic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Todd's paralysis (post-ictal) - resolves gradually"
      },
      {
        tier: 3,
        category: 'history',
        id: 'migraine_history',
        text: "History of similar episodes with migraines?",
        type: 'yesno',
        effects: { yes: { mimic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Complex/hemiplegic migraine - younger, gradual onset"
      },
    ],
    notUseful: [],
    decisionRules: [
      {
        name: "Cincinnati Prehospital Stroke Scale",
        description: "Facial droop, Arm drift, Speech abnormality",
        interpretation: "1 abnormal finding: >70% stroke probability. 3 abnormal: >85% probability."
      },
      {
        name: "NIHSS",
        description: "11-item neurologic examination scale (0-42 points)",
        interpretation: "0-4: mild. 5-14: moderate. 15-24: severe. ≥25: very severe. NIHSS ≥9 suggests large vessel occlusion → thrombectomy candidate."
      }
    ]
  },

  pneumonia: {
    name: "Acute Cough (Pneumonia)",
    icon: "Wind",
    primaryObjective: "Distinguish pneumonia (requiring antibiotics) from acute bronchitis/viral URI",
    evidence: "2020 Meta-analysis (Ebell et al.); Diehr Clinical Decision Rule",
    diagnoses: [
      { id: 'pneumonia', name: 'Pneumonia', baseProb: 0.10, severity: 'moderate' },
      { id: 'bronchitis', name: 'Acute Bronchitis', baseProb: 0.50, severity: 'low' },
      { id: 'uri', name: 'Viral URI', baseProb: 0.35, severity: 'low' },
    ],
    questions: [
      {
        tier: 1,
        category: 'exam',
        id: 'abnormal_impression',
        text: "Abnormal clinical impression (patient 'looks sick')?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 6.3 } } },
        evidence: "LR+ 6.3 - best single predictor (clinical gestalt)"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'asymmetric_chest_pneumonia',
        text: "Asymmetric chest expansion?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 44.0 } } },
        evidence: "LR+ 44 - most specific physical finding (100% specificity)"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'egophony_pneumonia',
        text: "Egophony ('E' → 'A' change)?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 6.2 } } },
        evidence: "LR+ 6.2 - consolidation"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'dullness_pneumonia',
        text: "Dullness to percussion?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 2.6 } } },
        evidence: "LR+ 2.6 - consolidation or effusion"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'fever_38',
        text: "Measured temperature ≥38°C?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 2.5 } } },
        evidence: "LR+ 2.5 - objective fever"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'tachypnea',
        text: "Respiratory rate ≥20/min?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 3.5 } } },
        evidence: "LR+ 3.5 - tachypnea"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'tachycardia_pneumonia',
        text: "Pulse >100/min?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 2.8 } } },
        evidence: "LR+ 2.8 - tachycardia"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'crackles',
        text: "Crackles (rales) on auscultation?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 2.4 } } },
        evidence: "LR+ 2.4 - alveolar process"
      },
      // Rule-outs
      {
        tier: 2,
        category: 'exam',
        id: 'all_vitals_normal',
        text: "ALL vital signs normal?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 0.25 } } },
        evidence: "LR- 0.25 - strong rule-out if all vitals normal"
      },
      {
        tier: 2,
        category: 'history',
        id: 'sore_throat',
        text: "Sore throat present?",
        type: 'yesno',
        effects: { yes: { uri: { qualitative: 'increases' }, pneumonia: { lr: 0.78 } } },
        evidence: "LR 0.78 - suggests viral URI, decreases pneumonia probability"
      },
      {
        tier: 2,
        category: 'history',
        id: 'rhinorrhea',
        text: "Rhinorrhea (runny nose)?",
        type: 'yesno',
        effects: { yes: { uri: { qualitative: 'increases' }, pneumonia: { lr: 0.78 } } },
        evidence: "LR 0.78 - suggests viral URI (Diehr rule: -2 points)"
      },
      {
        tier: 2,
        category: 'history',
        id: 'asthma_history',
        text: "History of asthma?",
        type: 'yesno',
        effects: { yes: { pneumonia: { lr: 0.1 } } },
        evidence: "LR 0.1 - less likely pneumonia in acute exacerbation"
      },
    ],
    notUseful: [
      "Purulent sputum: not reliable for distinguishing pneumonia from bronchitis"
    ],
    decisionRules: [
      {
        name: "Diehr Clinical Decision Rule",
        description: "Rhinorrhea (-2), Sore throat (-1), Night sweats (+1), Myalgia (+1), Sputum all day (+1), RR>25 (+2), Temp≥100°F (+2)",
        interpretation: "-3 to -2 points: <1% pneumonia. +3 to +6: 27% pneumonia. Absence of abnormal vitals + normal auscultation = CXR usually not needed."
      }
    ]
  },

  uti: {
    name: "Urinary Symptoms (UTI)",
    icon: "Activity",
    primaryObjective: "Diagnose uncomplicated UTI vs complicated UTI/pyelonephritis; distinguish from STI/vaginitis",
    evidence: "JAMA Rational Clinical Examination 2002",
    diagnoses: [
      { id: 'uti', name: 'UTI', baseProb: 0.50, severity: 'moderate' },
      { id: 'pyelo', name: 'Pyelonephritis', baseProb: 0.10, severity: 'high' },
      { id: 'vaginitis', name: 'Vaginitis/STI', baseProb: 0.20, severity: 'moderate' },
      { id: 'other', name: 'Other/Noninfectious', baseProb: 0.20, severity: 'low' },
    ],
    questions: [
      // High-value combinations
      {
        tier: 1,
        category: 'history',
        id: 'dysuria_frequency_no_discharge',
        text: "Dysuria + frequency + NO vaginal discharge or irritation?",
        type: 'yesno',
        effects: { yes: { uti: { lr: 24.6 } } },
        evidence: "LR+ 24.6 - most powerful combination (JAMA 2002)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'self_diagnosis_uti',
        text: "Patient self-diagnosis of UTI (recurrent UTI patient)?",
        type: 'yesno',
        effects: { yes: { uti: { lr: 4.0 } } },
        evidence: "LR+ 4.0 - patient recognition valuable"
      },
      // Individual symptoms
      {
        tier: 2,
        category: 'history',
        id: 'dysuria',
        text: "Dysuria (painful urination)?",
        type: 'yesno',
        effects: { yes: { uti: { lr: 1.5 } }, no: { uti: { lr: 0.5 } } },
        evidence: "LR+ 1.5, LR- 0.5 - modest predictor"
      },
      {
        tier: 2,
        category: 'history',
        id: 'frequency',
        text: "Urinary frequency?",
        type: 'yesno',
        effects: { yes: { uti: { lr: 2.0 } }, no: { uti: { lr: 0.2 } } },
        evidence: "LR+ 1.8-2.3, LR- 0.2 - better predictor than dysuria alone"
      },
      {
        tier: 2,
        category: 'history',
        id: 'hematuria',
        text: "Hematuria (blood in urine)?",
        type: 'yesno',
        effects: { yes: { uti: { lr: 2.0 } } },
        evidence: "LR+ 2.0 - supports diagnosis"
      },
      // Rule-outs
      {
        tier: 2,
        category: 'history',
        id: 'vaginal_discharge',
        text: "Vaginal discharge present?",
        type: 'yesno',
        effects: { yes: { uti: { lr: 0.3 }, vaginitis: { qualitative: 'increases' } } },
        evidence: "LR 0.3 - consider vaginitis, STI instead of UTI"
      },
      {
        tier: 2,
        category: 'history',
        id: 'vaginal_irritation',
        text: "Vaginal irritation present?",
        type: 'yesno',
        effects: { yes: { uti: { lr: 0.2 }, vaginitis: { qualitative: 'increases' } } },
        evidence: "LR 0.2 - strongly suggests vaginitis over UTI"
      },
      // Pyelonephritis
      {
        tier: 2,
        category: 'history',
        id: 'fever_flank_pain',
        text: "Fever + flank pain?",
        type: 'yesno',
        effects: { yes: { pyelo: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Suggests pyelonephritis (upper tract)"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'cva_tenderness',
        text: "CVA tenderness?",
        type: 'yesno',
        effects: { yes: { pyelo: { lr: 1.7 } } },
        evidence: "LR+ 1.7 - modest, suggests pyelonephritis"
      },
    ],
    notUseful: [
      "Suprapubic pain alone: LR 1.0 - not predictive",
      "Urgency alone: LR+ 1.2 - weak predictor"
    ],
    decisionRules: [
      {
        name: "Urinalysis Interpretation",
        description: "Nitrites, Leukocyte esterase",
        interpretation: "Nitrites +: PPV 75-95%. LE +: PPV 65-85%. Both +: PPV ~95%. Both -: NPV ~92% (reasonably rules out)."
      }
    ]
  },

  rashWithFever: {
    name: "Rash with Fever",
    icon: "Thermometer",
    primaryObjective: "Identify life-threatening infections (meningococcemia, necrotizing fasciitis, RMSF, toxic shock)",
    evidence: "Clinical reviews; sepsis guidelines; LRINEC score validation",
    diagnoses: [
      { id: 'meningococcemia', name: 'Meningococcemia', baseProb: 0.02, severity: 'critical' },
      { id: 'necfasc', name: 'Necrotizing Fasciitis', baseProb: 0.01, severity: 'critical' },
      { id: 'rmsf', name: 'Rocky Mountain Spotted Fever', baseProb: 0.02, severity: 'critical' },
      { id: 'tss', name: 'Toxic Shock Syndrome', baseProb: 0.01, severity: 'critical' },
      { id: 'endocarditis', name: 'Endocarditis', baseProb: 0.02, severity: 'critical' },
      { id: 'viral', name: 'Viral Exanthem', baseProb: 0.60, severity: 'low' },
      { id: 'drug', name: 'Drug Reaction', baseProb: 0.15, severity: 'moderate' },
    ],
    questions: [
      // Tier 1: Life-threats
      {
        tier: 1,
        category: 'exam',
        id: 'petechiae_purpura',
        text: "Petechial or purpuric rash (non-blanching)?",
        type: 'yesno',
        effects: { yes: { meningococcemia: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "EMERGENCY - Fever + petechiae/purpura = meningococcemia until proven otherwise"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'rapid_rash_spread',
        text: "Rapidly spreading rash (hours)?",
        type: 'yesno',
        effects: { yes: { meningococcemia: { qualitative: 'increases' }, necfasc: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Rapid evolution suggests serious bacterial infection"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'hypotension_rash',
        text: "Hypotension or shock?",
        type: 'yesno',
        effects: { yes: { meningococcemia: { qualitative: 'emergency' }, tss: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "Septic shock - immediate resuscitation needed"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'ill_toxic_appearance',
        text: "Ill or toxic appearance?",
        type: 'yesno',
        effects: { yes: { meningococcemia: { qualitative: 'increases' }, necfasc: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Clinical gestalt for serious bacterial infection"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'pain_out_of_proportion_rash',
        text: "Pain out of proportion to visible skin findings?",
        type: 'yesno',
        effects: { yes: { necfasc: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "MOST IMPORTANT early finding for necrotizing fasciitis"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'crepitus',
        text: "Crepitus on palpation?",
        type: 'yesno',
        effects: { yes: { necfasc: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "Gas in tissues - necrotizing fasciitis, surgical emergency"
      },
      // Tier 2: Characterization
      {
        tier: 2,
        category: 'exam',
        id: 'palms_soles',
        text: "Rash involving palms and soles?",
        type: 'yesno',
        effects: { yes: { rmsf: { qualitative: 'increases' }, endocarditis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "RMSF classic distribution (ankles/wrists → central + palms/soles). Also Janeway lesions in endocarditis."
      },
      {
        tier: 2,
        category: 'history',
        id: 'tick_exposure',
        text: "Recent tick exposure or endemic area (SE/south-central US)?",
        type: 'yesno',
        effects: { yes: { rmsf: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "RMSF risk factor - treat empirically with doxycycline if suspected"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'diffuse_erythroderma',
        text: "Diffuse erythroderma ('sunburn' rash)?",
        type: 'yesno',
        effects: { yes: { tss: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Characteristic of toxic shock syndrome"
      },
      {
        tier: 2,
        category: 'history',
        id: 'tampon_wound_surgery',
        text: "Recent tampon use, wound, or surgery?",
        type: 'yesno',
        effects: { yes: { tss: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "TSS risk factors"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'new_murmur',
        text: "New heart murmur?",
        type: 'yesno',
        effects: { yes: { endocarditis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Duke criterion for endocarditis"
      },
      {
        tier: 2,
        category: 'history',
        id: 'ivdu_rash',
        text: "IV drug use?",
        type: 'yesno',
        effects: { yes: { endocarditis: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Major endocarditis risk factor"
      },
      // Tier 3: Lower acuity
      {
        tier: 3,
        category: 'history',
        id: 'new_medication',
        text: "New medication in past 2 weeks?",
        type: 'yesno',
        effects: { yes: { drug: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Drug reaction timing - usually 7-14 days after starting"
      },
      {
        tier: 3,
        category: 'exam',
        id: 'well_appearing',
        text: "Patient well-appearing despite rash?",
        type: 'yesno',
        effects: { yes: { viral: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Viral exanthems typically well-appearing"
      },
      {
        tier: 3,
        category: 'exam',
        id: 'maculopapular_blanching',
        text: "Maculopapular, blanching rash?",
        type: 'yesno',
        effects: { yes: { viral: { qualitative: 'increases' }, drug: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Typical pattern for viral exanthem or drug reaction"
      },
    ],
    notUseful: [],
    decisionRules: [
      {
        name: "LRINEC Score (Necrotizing Fasciitis)",
        description: "CRP≥150 (4pts), WBC 15-25k (1pt) or >25k (2pts), Hgb 11-13.5 (1pt) or <11 (2pts), Na<135 (2pts), Cr>1.6 (2pts), Glucose>180 (1pt)",
        interpretation: "Score ≥6: High suspicion for necrotizing fasciitis → surgical consultation"
      },
      {
        name: "Tumbler Test",
        description: "Press glass firmly against rash",
        interpretation: "Petechiae/purpura will NOT blanch (remain visible through glass) - concerning for meningococcemia"
      }
    ]
  },

  seizure: {
    name: "Seizure (First-Time)",
    icon: "Brain",
    primaryObjective: "Distinguish provoked vs unprovoked seizure; identify underlying cause; assess for status epilepticus",
    evidence: "AAN guidelines; ACEP clinical policy on seizures",
    diagnoses: [
      { id: 'provoked', name: 'Provoked Seizure', baseProb: 0.40, severity: 'moderate' },
      { id: 'unprovoked', name: 'Unprovoked/Epilepsy', baseProb: 0.30, severity: 'moderate' },
      { id: 'structural', name: 'Structural Lesion', baseProb: 0.10, severity: 'high' },
      { id: 'metabolic_sz', name: 'Metabolic Cause', baseProb: 0.10, severity: 'high' },
      { id: 'syncope_mimic', name: 'Syncope (Mimic)', baseProb: 0.10, severity: 'moderate' },
    ],
    questions: [
      // Tier 1: Confirm seizure and assess for status
      {
        tier: 1,
        category: 'history',
        id: 'witnessed_tonic_clonic',
        text: "Witnessed tonic-clonic activity?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'increases' }, unprovoked: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Helps confirm true seizure vs syncope or other mimic"
      },
      {
        tier: 1,
        category: 'history',
        id: 'post_ictal_confusion',
        text: "Post-ictal confusion (>5 minutes)?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'increases' }, unprovoked: { qualitative: 'increases' } }, no: { syncope_mimic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Prolonged post-ictal state supports true seizure. Syncope recovers within seconds-minutes."
      },
      {
        tier: 1,
        category: 'history',
        id: 'lateral_tongue_bite',
        text: "Lateral tongue bite?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'increases' }, unprovoked: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "LATERAL tongue bite highly specific for seizure (vs tip bite in syncope)"
      },
      {
        tier: 1,
        category: 'history',
        id: 'duration_over_5min',
        text: "Seizure duration >5 minutes or recurrent without recovery?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "STATUS EPILEPTICUS - requires immediate treatment"
      },
      // Tier 2: Identify cause
      {
        tier: 2,
        category: 'history',
        id: 'alcohol_withdrawal',
        text: "Recent alcohol cessation (24-48h) or heavy use?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Alcohol withdrawal seizures - provoked, usually 24-48h after last drink"
      },
      {
        tier: 2,
        category: 'history',
        id: 'drug_use_sz',
        text: "Illicit drug use (cocaine, amphetamines)?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Drug-induced seizure - provoked"
      },
      {
        tier: 2,
        category: 'history',
        id: 'sleep_deprivation',
        text: "Significant sleep deprivation?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Known seizure trigger"
      },
      {
        tier: 2,
        category: 'history',
        id: 'recent_head_trauma',
        text: "Recent head trauma?",
        type: 'yesno',
        effects: { yes: { structural: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Post-traumatic seizure - needs imaging"
      },
      {
        tier: 2,
        category: 'history',
        id: 'cancer_history_sz',
        text: "History of cancer?",
        type: 'yesno',
        effects: { yes: { structural: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Brain metastases - needs imaging"
      },
      {
        tier: 2,
        category: 'history',
        id: 'hiv_immunocompromised',
        text: "HIV or immunocompromised?",
        type: 'yesno',
        effects: { yes: { structural: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "CNS infections, toxoplasmosis - needs imaging and LP"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'focal_deficits_sz',
        text: "Focal neurologic deficits (not just post-ictal)?",
        type: 'yesno',
        effects: { yes: { structural: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Structural lesion - needs imaging"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'fever_sz',
        text: "Fever present?",
        type: 'yesno',
        effects: { yes: { provoked: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "CNS infection must be ruled out - consider LP"
      },
      // Tier 3: Syncope mimics
      {
        tier: 3,
        category: 'history',
        id: 'prodrome_lightheaded',
        text: "Prodrome of lightheadedness, warmth, tunnel vision?",
        type: 'yesno',
        effects: { yes: { syncope_mimic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic vasovagal prodrome - suggests syncope not seizure"
      },
      {
        tier: 3,
        category: 'history',
        id: 'triggered_standing',
        text: "Triggered by prolonged standing, pain, or emotional stress?",
        type: 'yesno',
        effects: { yes: { syncope_mimic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Vasovagal triggers - suggests syncope"
      },
      {
        tier: 3,
        category: 'history',
        id: 'immediate_recovery',
        text: "Immediate return to baseline after event?",
        type: 'yesno',
        effects: { yes: { syncope_mimic: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Rapid recovery typical of syncope, not seizure"
      },
    ],
    notUseful: [
      "Urinary incontinence: occurs in both seizure AND syncope - not discriminating"
    ],
    decisionRules: [
      {
        name: "ACEP Imaging Recommendations",
        description: "First-time seizure imaging indications",
        interpretation: "Emergent CT: focal onset, persistent altered mental status, fever, trauma, headache, cancer, anticoagulation, HIV/immunocompromised. All first-time seizures in adults should have neuroimaging (CT acutely, MRI outpatient)."
      }
    ]
  },

  syncope: {
    name: "Syncope",
    icon: "Activity",
    primaryObjective: "Identify cardiac syncope (high risk) vs reflex/orthostatic (lower risk)",
    evidence: "San Francisco Syncope Rule; Canadian Syncope Risk Score; EGSYS score",
    diagnoses: [
      { id: 'cardiac_arrhythmia', name: 'Cardiac Arrhythmia', baseProb: 0.10, severity: 'critical' },
      { id: 'structural_cardiac', name: 'Structural Heart Disease', baseProb: 0.05, severity: 'critical' },
      { id: 'vasovagal', name: 'Vasovagal', baseProb: 0.40, severity: 'low' },
      { id: 'orthostatic_syncope', name: 'Orthostatic', baseProb: 0.15, severity: 'moderate' },
      { id: 'unknown_syncope', name: 'Unknown/Other', baseProb: 0.30, severity: 'moderate' },
    ],
    questions: [
      // Tier 1: Cardiac red flags
      {
        tier: 1,
        category: 'history',
        id: 'exertional_syncope',
        text: "Syncope during exertion?",
        type: 'yesno',
        effects: { yes: { structural_cardiac: { qualitative: 'increases' }, cardiac_arrhythmia: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Red flag - HCM, aortic stenosis, arrhythmia"
      },
      {
        tier: 1,
        category: 'history',
        id: 'syncope_supine',
        text: "Syncope while supine or sitting?",
        type: 'yesno',
        effects: { yes: { cardiac_arrhythmia: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Red flag - cannot be orthostatic or vasovagal"
      },
      {
        tier: 1,
        category: 'history',
        id: 'palpitations_before_syncope',
        text: "Palpitations immediately before syncope?",
        type: 'yesno',
        effects: { yes: { cardiac_arrhythmia: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Suggests arrhythmic cause"
      },
      {
        tier: 1,
        category: 'history',
        id: 'family_sudden_death_syncope',
        text: "Family history of sudden cardiac death <50 years?",
        type: 'yesno',
        effects: { yes: { cardiac_arrhythmia: { qualitative: 'increases' }, structural_cardiac: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Red flag - inherited arrhythmia syndromes, HCM"
      },
      {
        tier: 1,
        category: 'history',
        id: 'known_heart_disease',
        text: "Known structural heart disease or CHF?",
        type: 'yesno',
        effects: { yes: { cardiac_arrhythmia: { qualitative: 'increases' }, structural_cardiac: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "San Francisco Syncope Rule criterion - high risk"
      },
      {
        tier: 1,
        category: 'exam',
        id: 'abnormal_ecg',
        text: "Abnormal ECG (non-sinus rhythm, new changes)?",
        type: 'yesno',
        effects: { yes: { cardiac_arrhythmia: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "San Francisco Syncope Rule criterion"
      },
      // Tier 2: Characterization
      {
        tier: 2,
        category: 'history',
        id: 'prodrome_vasovagal',
        text: "Prodrome of warmth, nausea, diaphoresis, tunnel vision?",
        type: 'yesno',
        effects: { yes: { vasovagal: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic vasovagal prodrome"
      },
      {
        tier: 2,
        category: 'history',
        id: 'trigger_pain_emotion',
        text: "Triggered by pain, emotion, prolonged standing, or hot environment?",
        type: 'yesno',
        effects: { yes: { vasovagal: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Vasovagal triggers"
      },
      {
        tier: 2,
        category: 'history',
        id: 'positional_change',
        text: "Occurred immediately after standing from lying/sitting?",
        type: 'yesno',
        effects: { yes: { orthostatic_syncope: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Classic orthostatic pattern"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'orthostatic_vitals',
        text: "Orthostatic vital signs positive (SBP drop ≥20 or HR rise ≥30)?",
        type: 'yesno',
        effects: { yes: { orthostatic_syncope: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Confirms orthostatic hypotension"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'systolic_murmur',
        text: "Systolic murmur (especially crescendo-decrescendo)?",
        type: 'yesno',
        effects: { yes: { structural_cardiac: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Aortic stenosis, HCM"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'low_hematocrit',
        text: "Low hematocrit (<30%)?",
        type: 'yesno',
        effects: { yes: { orthostatic_syncope: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "San Francisco Syncope Rule criterion - anemia/bleeding"
      },
    ],
    notUseful: [],
    decisionRules: [
      {
        name: "San Francisco Syncope Rule",
        description: "CHF history, Hct<30%, Abnormal ECG, Dyspnea, SBP<90",
        interpretation: "ANY positive = high risk, needs further workup. All negative = low risk (<2% serious outcome at 7 days). 98% sensitivity."
      },
      {
        name: "Canadian Syncope Risk Score",
        description: "Validated risk stratification tool",
        interpretation: "Predicts 30-day serious adverse events. Score -3 to +3 = very low risk (<1%). Score ≥4 = high risk (>10%)."
      }
    ]
  },

  backPain: {
    name: "Back Pain",
    icon: "Activity",
    primaryObjective: "Identify surgical emergencies (cauda equina, epidural abscess, malignancy, AAA) from mechanical causes",
    evidence: "Deyo et al. red flags; AAFP systematic review",
    diagnoses: [
      { id: 'cauda', name: 'Cauda Equina Syndrome', baseProb: 0.01, severity: 'critical' },
      { id: 'epidural_abscess', name: 'Epidural Abscess', baseProb: 0.005, severity: 'critical' },
      { id: 'malignancy', name: 'Spinal Malignancy', baseProb: 0.01, severity: 'critical' },
      { id: 'fracture', name: 'Vertebral Fracture', baseProb: 0.02, severity: 'high' },
      { id: 'aaa_back', name: 'AAA (Referred)', baseProb: 0.005, severity: 'critical' },
      { id: 'mechanical', name: 'Mechanical/MSK', baseProb: 0.90, severity: 'low' },
    ],
    questions: [
      // Tier 1: Red flags
      {
        tier: 1,
        category: 'history',
        id: 'urinary_retention',
        text: "New urinary retention or incontinence?",
        type: 'yesno',
        effects: { yes: { cauda: { lr: 8.0 } }, no: { cauda: { lr: 0.6 } } },
        evidence: "LR+ 8.0, LR- 0.6 - cardinal feature of cauda equina. EMERGENT MRI."
      },
      {
        tier: 1,
        category: 'history',
        id: 'saddle_anesthesia',
        text: "Saddle anesthesia (numbness perineum/buttocks)?",
        type: 'yesno',
        effects: { yes: { cauda: { lr: 7.0 } }, no: { cauda: { lr: 0.5 } } },
        evidence: "LR+ 7.0, LR- 0.5 - S2-S4 involvement. EMERGENT MRI."
      },
      {
        tier: 1,
        category: 'history',
        id: 'bilateral_leg_weakness',
        text: "Bilateral leg weakness or progressive motor deficit?",
        type: 'yesno',
        effects: { yes: { cauda: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "EMERGENT MRI - cauda equina or cord compression"
      },
      {
        tier: 1,
        category: 'history',
        id: 'fecal_incontinence',
        text: "Fecal incontinence?",
        type: 'yesno',
        effects: { yes: { cauda: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "EMERGENT MRI - late cauda equina sign"
      },
      // Tier 2: Infection, malignancy, fracture
      {
        tier: 2,
        category: 'history',
        id: 'cancer_history',
        text: "History of cancer?",
        type: 'yesno',
        effects: { yes: { malignancy: { lr: 6.0 } }, no: { malignancy: { lr: 0.3 } } },
        evidence: "LR+ 6.0, LR- 0.3 - MOST useful red flag for spinal metastases"
      },
      {
        tier: 2,
        category: 'history',
        id: 'unexplained_weight_loss',
        text: "Unexplained weight loss?",
        type: 'yesno',
        effects: { yes: { malignancy: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Red flag for malignancy"
      },
      {
        tier: 2,
        category: 'history',
        id: 'fever_back',
        text: "Fever with back pain?",
        type: 'yesno',
        effects: { yes: { epidural_abscess: { lr: 3.5 } }, no: { epidural_abscess: { lr: 0.5 } } },
        evidence: "LR+ 3.5, LR- 0.5 - fever absent in 30-50% of epidural abscess"
      },
      {
        tier: 2,
        category: 'history',
        id: 'ivdu_back',
        text: "IV drug use?",
        type: 'yesno',
        effects: { yes: { epidural_abscess: { lr: 5.0 } }, no: { epidural_abscess: { lr: 0.6 } } },
        evidence: "LR+ 5.0, LR- 0.6 - major risk factor for epidural abscess"
      },
      {
        tier: 2,
        category: 'history',
        id: 'recent_spine_procedure',
        text: "Recent spinal procedure or injection?",
        type: 'yesno',
        effects: { yes: { epidural_abscess: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Risk factor for epidural abscess"
      },
      {
        tier: 2,
        category: 'history',
        id: 'age_over_50',
        text: "Age >50 with new back pain?",
        type: 'yesno',
        effects: { yes: { malignancy: { qualitative: 'increases' }, fracture: { qualitative: 'increases' }, aaa_back: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Increases probability of serious pathology"
      },
      {
        tier: 2,
        category: 'history',
        id: 'trauma_back',
        text: "Significant trauma or minor trauma in osteoporotic patient?",
        type: 'yesno',
        effects: { yes: { fracture: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Vertebral fracture risk"
      },
      {
        tier: 2,
        category: 'history',
        id: 'steroid_use',
        text: "Chronic corticosteroid use?",
        type: 'yesno',
        effects: { yes: { fracture: { qualitative: 'increases' }, epidural_abscess: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Osteoporosis (fracture) and immunosuppression (infection) risk"
      },
      // AAA
      {
        tier: 2,
        category: 'history',
        id: 'abdominal_pain_with_back',
        text: "Associated abdominal pain?",
        type: 'yesno',
        effects: { yes: { aaa_back: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "AAA can present with back pain"
      },
      {
        tier: 2,
        category: 'exam',
        id: 'pulsatile_mass_back',
        text: "Pulsatile abdominal mass? (Male >60 with back pain)",
        type: 'yesno',
        effects: { yes: { aaa_back: { qualitative: 'emergency' } } },
        qualitative: true,
        evidence: "AAA - surgical emergency"
      },
      // Tier 3: Mechanical features
      {
        tier: 3,
        category: 'history',
        id: 'improves_rest',
        text: "Pain improves with rest?",
        type: 'yesno',
        effects: { yes: { mechanical: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Typical mechanical pattern"
      },
      {
        tier: 3,
        category: 'history',
        id: 'worse_with_movement',
        text: "Pain worse with movement/bending?",
        type: 'yesno',
        effects: { yes: { mechanical: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Typical mechanical pattern"
      },
      {
        tier: 3,
        category: 'exam',
        id: 'normal_neuro',
        text: "Neurologic exam normal?",
        type: 'yesno',
        effects: { yes: { mechanical: { qualitative: 'increases' } } },
        qualitative: true,
        evidence: "Reassuring for mechanical cause"
      },
    ],
    notUseful: [
      "Night pain alone: many false positives - not specific for malignancy"
    ],
    decisionRules: []
  }
};

export default clinicalData;
