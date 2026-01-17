# Clinical Decision Support Tool

An evidence-based diagnostic interview companion with real-time Bayesian probability updates.

## Features

### 🩺 16 Chief Complaints
- Chest Pain
- Headache  
- Abdominal Pain
- Dyspnea
- Vertigo/Dizziness
- Syncope
- Back Pain
- Fever (general)
- Palpitations
- Acute Joint Pain
- GI Bleeding
- Altered Mental Status
- Focal Weakness (Stroke)
- Acute Cough (Pneumonia)
- UTI
- Rash with Fever
- Seizure

### 📊 Evidence-Based Questions
- ~180 questions with likelihood ratios from peer-reviewed literature
- Sources: JAMA Rational Clinical Examination, McGee's Evidence-Based Physical Diagnosis
- Clear distinction between quantitative (LR-based) and qualitative findings
- Tiered approach: Life-threats → Characterization → Risk stratification

### 🧮 Interactive Clinical Calculators
- **HEART Score** - Chest pain risk stratification
- **Wells Criteria (PE)** - Pulmonary embolism probability
- **Glasgow-Blatchford Score** - GI bleeding severity
- **CURB-65** - Pneumonia severity
- **Alvarado Score** - Appendicitis prediction

### 📝 Documentation Features
- **Generate Clinical Note** - Auto-formatted note with findings and differential
- **Export JSON** - Save complete assessment data
- **Print Report** - Print-optimized layout for records

### 🎯 Real-Time Probability Engine
- Bayesian updates using likelihood ratios
- Visual probability bars with severity color-coding
- Base probability markers for comparison
- Qualitative findings tracked separately

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect repo to Vercel
3. Auto-deploys on push

### Netlify
1. Build command: `npm run build`
2. Publish directory: `dist`

### Manual
1. Run `npm run build`
2. Upload `dist/` folder to any static host

## Project Structure

```
clinical-decision-support/
├── src/
│   ├── App.jsx           # Main component with all features
│   ├── clinicalData.js   # Evidence-based clinical data
│   ├── main.jsx          # React entry point
│   └── index.css         # Tailwind + custom styles
├── public/
│   └── stethoscope.svg   # Favicon
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Evidence Sources

- JAMA Rational Clinical Examination series
- McGee's Evidence-Based Physical Diagnosis (5th ed)
- Ottawa SAH Rule (Perry et al., JAMA 2013)
- Wells Criteria meta-analyses
- HINTS exam validation (Kattah et al., Stroke 2009)
- Glasgow-Blatchford Score validation
- HEART Score validation studies
- CURB-65 validation studies
- Confusion Assessment Method (CAM)

## Disclaimer

This tool is for **educational purposes only**. It is not a substitute for professional medical evaluation. Clinical judgment should always be applied when making diagnostic and treatment decisions.

## License

MIT License
