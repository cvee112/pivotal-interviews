import React, { useState, useCallback, useMemo, useRef } from 'react';
import { ChevronRight, ChevronDown, AlertTriangle, CheckCircle, XCircle, Activity, Stethoscope, ClipboardList, Info, RotateCcw, ArrowRight, Heart, Brain, Wind, Thermometer, BookOpen, AlertCircle, Calculator, Download, FileText, Printer, Copy, Check, X } from 'lucide-react';
import { clinicalData } from './clinicalData.js';

// Icon mapping
const iconMap = {
  Heart,
  Brain,
  Wind,
  Activity,
  Thermometer
};

// Utility functions for Bayesian calculations
const probToOdds = (prob) => prob / (1 - prob);
const oddsToProbability = (odds) => odds / (1 + odds);

// Assumed LR values for qualitative findings (when toggle enabled)
const QUALITATIVE_LR_ASSUMPTIONS = {
  emergency: 5.0,      // Strong clinical signal
  diagnostic: 10.0,    // Near-pathognomonic finding
  increases: 2.0,      // Moderate increase
  decreases: 0.5,      // Moderate decrease
  treatment_eligible: 1.0  // No probability change
};

// ==================== CLINICAL CALCULATORS ====================
const clinicalCalculators = {
  heart: {
    name: "HEART Score",
    description: "Risk stratification for chest pain patients",
    indication: "chestPain",
    items: [
      { id: 'history', label: 'History', options: [
        { value: 0, text: 'Slightly suspicious' },
        { value: 1, text: 'Moderately suspicious' },
        { value: 2, text: 'Highly suspicious' }
      ]},
      { id: 'ecg', label: 'ECG', options: [
        { value: 0, text: 'Normal' },
        { value: 1, text: 'Non-specific repolarization abnormality' },
        { value: 2, text: 'Significant ST depression' }
      ]},
      { id: 'age', label: 'Age', options: [
        { value: 0, text: '<45 years' },
        { value: 1, text: '45-64 years' },
        { value: 2, text: '≥65 years' }
      ]},
      { id: 'risk', label: 'Risk Factors', options: [
        { value: 0, text: 'No risk factors' },
        { value: 1, text: '1-2 risk factors' },
        { value: 2, text: '≥3 risk factors or known CAD' }
      ]},
      { id: 'troponin', label: 'Troponin', options: [
        { value: 0, text: 'Normal' },
        { value: 1, text: '1-3x upper limit' },
        { value: 2, text: '>3x upper limit' }
      ]}
    ],
    interpret: (score) => {
      if (score <= 3) return { risk: 'Low', mace: '0.9-1.7%', action: 'Consider early discharge', color: 'green' };
      if (score <= 6) return { risk: 'Moderate', mace: '12-16.6%', action: 'Admit for observation', color: 'yellow' };
      return { risk: 'High', mace: '50-65%', action: 'Early invasive strategy', color: 'red' };
    }
  },
  wellsPE: {
    name: "Wells Criteria (PE)",
    description: "Pre-test probability for pulmonary embolism",
    indication: "dyspnea",
    items: [
      { id: 'dvt', label: 'Clinical signs of DVT', options: [
        { value: 0, text: 'No' },
        { value: 3, text: 'Yes (+3)' }
      ]},
      { id: 'alternative', label: 'PE most likely diagnosis', options: [
        { value: 0, text: 'No' },
        { value: 3, text: 'Yes (+3)' }
      ]},
      { id: 'hr', label: 'Heart rate >100', options: [
        { value: 0, text: 'No' },
        { value: 1.5, text: 'Yes (+1.5)' }
      ]},
      { id: 'immobilization', label: 'Immobilization/surgery past 4 weeks', options: [
        { value: 0, text: 'No' },
        { value: 1.5, text: 'Yes (+1.5)' }
      ]},
      { id: 'prior', label: 'Prior DVT/PE', options: [
        { value: 0, text: 'No' },
        { value: 1.5, text: 'Yes (+1.5)' }
      ]},
      { id: 'hemoptysis', label: 'Hemoptysis', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'malignancy', label: 'Active malignancy', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]}
    ],
    interpret: (score) => {
      if (score <= 4) return { risk: 'PE Unlikely', probability: '<15%', action: 'D-dimer; if negative, PE ruled out', color: 'green' };
      return { risk: 'PE Likely', probability: '>15%', action: 'CT angiography indicated', color: 'red' };
    }
  },
  glasgowBlatchford: {
    name: "Glasgow-Blatchford Score",
    description: "Pre-endoscopy risk stratification for upper GI bleeding",
    indication: "giBleed",
    items: [
      { id: 'bun', label: 'BUN (mg/dL)', options: [
        { value: 0, text: '<18.2' },
        { value: 2, text: '18.2-22.4' },
        { value: 3, text: '22.4-28' },
        { value: 4, text: '28-70' },
        { value: 6, text: '≥70' }
      ]},
      { id: 'hgb_male', label: 'Hemoglobin - Male (g/dL)', options: [
        { value: 0, text: '≥13' },
        { value: 1, text: '12-13' },
        { value: 3, text: '10-12' },
        { value: 6, text: '<10' }
      ]},
      { id: 'sbp', label: 'Systolic BP', options: [
        { value: 0, text: '≥110' },
        { value: 1, text: '100-109' },
        { value: 2, text: '90-99' },
        { value: 3, text: '<90' }
      ]},
      { id: 'pulse', label: 'Pulse ≥100', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes' }
      ]},
      { id: 'melena', label: 'Melena', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes' }
      ]},
      { id: 'syncope', label: 'Syncope', options: [
        { value: 0, text: 'No' },
        { value: 2, text: 'Yes' }
      ]},
      { id: 'liver', label: 'Hepatic disease', options: [
        { value: 0, text: 'No' },
        { value: 2, text: 'Yes' }
      ]},
      { id: 'chf', label: 'Heart failure', options: [
        { value: 0, text: 'No' },
        { value: 2, text: 'Yes' }
      ]}
    ],
    interpret: (score) => {
      if (score === 0) return { risk: 'Very Low', probability: '<1%', action: 'Consider outpatient management', color: 'green' };
      if (score <= 5) return { risk: 'Low', probability: '5%', action: 'Admit, routine endoscopy', color: 'yellow' };
      return { risk: 'High', probability: '>50% need intervention', action: 'Urgent endoscopy', color: 'red' };
    }
  },
  curb65: {
    name: "CURB-65",
    description: "Pneumonia severity assessment",
    indication: "pneumonia",
    items: [
      { id: 'confusion', label: 'Confusion (new)', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'urea', label: 'BUN >19 mg/dL', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'rr', label: 'Respiratory rate ≥30', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'bp', label: 'BP: SBP<90 or DBP≤60', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'age65', label: 'Age ≥65', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]}
    ],
    interpret: (score) => {
      if (score <= 1) return { risk: 'Low', mortality: '1-3%', action: 'Outpatient treatment', color: 'green' };
      if (score === 2) return { risk: 'Moderate', mortality: '9%', action: 'Consider hospital admission', color: 'yellow' };
      return { risk: 'High', mortality: '15-40%', action: 'Hospital/ICU admission', color: 'red' };
    }
  },
  alvarado: {
    name: "Alvarado Score",
    description: "Clinical prediction for appendicitis",
    indication: "abdominalPain",
    items: [
      { id: 'migration', label: 'Migration of pain to RLQ', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'anorexia', label: 'Anorexia', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'nausea', label: 'Nausea/vomiting', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'rlq', label: 'RLQ tenderness', options: [
        { value: 0, text: 'No' },
        { value: 2, text: 'Yes (+2)' }
      ]},
      { id: 'rebound', label: 'Rebound tenderness', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'fever', label: 'Temperature >37.3°C', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]},
      { id: 'leukocytosis', label: 'Leukocytosis >10,000', options: [
        { value: 0, text: 'No' },
        { value: 2, text: 'Yes (+2)' }
      ]},
      { id: 'shift', label: 'Left shift (>75% neutrophils)', options: [
        { value: 0, text: 'No' },
        { value: 1, text: 'Yes (+1)' }
      ]}
    ],
    interpret: (score) => {
      if (score <= 4) return { risk: 'Low', probability: '<30%', action: 'Appendicitis unlikely, observe', color: 'green' };
      if (score <= 6) return { risk: 'Moderate', probability: '66%', action: 'Possible appendicitis, imaging', color: 'yellow' };
      return { risk: 'High', probability: '93%', action: 'Probable appendicitis, surgical consult', color: 'red' };
    }
  }
};

// ==================== CALCULATOR COMPONENT ====================
const CalculatorModal = ({ calculator, onClose }) => {
  const [values, setValues] = useState({});
  
  const score = useMemo(() => {
    return calculator.items.reduce((sum, item) => {
      return sum + (values[item.id] || 0);
    }, 0);
  }, [values, calculator.items]);
  
  const interpretation = calculator.interpret(score);
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">{calculator.name}</h3>
            <p className="text-xs text-slate-500">{calculator.description}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-4 space-y-4">
          {calculator.items.map(item => (
            <div key={item.id}>
              <label className="block text-sm font-medium text-slate-700 mb-2">{item.label}</label>
              <div className="space-y-1">
                {item.options.map(opt => (
                  <label key={opt.value} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="radio"
                      name={item.id}
                      checked={values[item.id] === opt.value}
                      onChange={() => setValues(prev => ({ ...prev, [item.id]: opt.value }))}
                      className="text-blue-600"
                    />
                    <span className="text-sm text-slate-600">{opt.text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <div className={`sticky bottom-0 p-4 border-t ${
          interpretation.color === 'green' ? 'bg-green-50 border-green-200' :
          interpretation.color === 'yellow' ? 'bg-yellow-50 border-yellow-200' :
          'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl font-bold">{score}</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              interpretation.color === 'green' ? 'bg-green-200 text-green-800' :
              interpretation.color === 'yellow' ? 'bg-yellow-200 text-yellow-800' :
              'bg-red-200 text-red-800'
            }`}>
              {interpretation.risk}
            </span>
          </div>
          <p className="text-sm font-medium">{interpretation.action}</p>
          {interpretation.mace && <p className="text-xs text-slate-600">MACE risk: {interpretation.mace}</p>}
          {interpretation.probability && <p className="text-xs text-slate-600">Probability: {interpretation.probability}</p>}
          {interpretation.mortality && <p className="text-xs text-slate-600">30-day mortality: {interpretation.mortality}</p>}
        </div>
      </div>
    </div>
  );
};

// ==================== NOTE GENERATOR ====================
const generateClinicalNote = (complaintData, answers, probabilities, qualitativeChanges, includeQualitative) => {
  const timestamp = new Date().toLocaleString();
  const positiveFindings = [];
  const negativeFindings = [];
  const notAsked = [];
  
  complaintData.questions.forEach(q => {
    if (answers[q.id] === 'yes') {
      positiveFindings.push(q.text.replace('?', ''));
    } else if (answers[q.id] === 'no') {
      negativeFindings.push(q.text.replace('?', ''));
    } else {
      notAsked.push(q.text);
    }
  });
  
  const topDiagnoses = complaintData.diagnoses
    .map(dx => ({ ...dx, prob: probabilities[dx.id] || dx.baseProb }))
    .sort((a, b) => b.prob - a.prob)
    .slice(0, 3);
  
  let note = `CLINICAL DECISION SUPPORT NOTE
Generated: ${timestamp}

CHIEF COMPLAINT: ${complaintData.name}

PRIMARY OBJECTIVE: ${complaintData.primaryObjective}

POSITIVE FINDINGS:
${positiveFindings.length > 0 ? positiveFindings.map(f => `• ${f}`).join('\n') : '• None documented'}

PERTINENT NEGATIVES:
${negativeFindings.length > 0 ? negativeFindings.map(f => `• ${f}`).join('\n') : '• None documented'}

DIFFERENTIAL DIAGNOSIS (by probability${includeQualitative ? ' - includes qualitative assumptions' : ''}):
${topDiagnoses.map((dx, i) => `${i + 1}. ${dx.name}: ${(dx.prob * 100).toFixed(1)}% (${dx.severity} severity)`).join('\n')}

`;

  if (complaintData.decisionRules && complaintData.decisionRules.length > 0) {
    note += `APPLICABLE DECISION RULES:\n`;
    complaintData.decisionRules.forEach(rule => {
      note += `• ${rule.name}: ${rule.interpretation}\n`;
    });
    note += '\n';
  }

  note += `DISCLAIMER: This tool is for educational purposes only. Clinical judgment should always be applied. This is not a substitute for professional medical evaluation.

Evidence sources: ${complaintData.evidence || 'JAMA Rational Clinical Examination series, McGee\'s Evidence-Based Physical Diagnosis'}`;

  return note;
};

// ==================== MAIN COMPONENT ====================
const ClinicalDecisionSupport = () => {
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentTier, setCurrentTier] = useState(1);
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [showEvidence, setShowEvidence] = useState(true);
  const [activeCalculator, setActiveCalculator] = useState(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [includeQualitative, setIncludeQualitative] = useState(false);
  const printRef = useRef(null);

  const complaintData = selectedComplaint ? clinicalData[selectedComplaint] : null;

  // Calculate current probabilities based on answers
  const calculateProbabilities = useCallback(() => {
    if (!complaintData) return { probabilities: {}, qualitativeChanges: {} };
    
    const probs = {};
    const qualChanges = {};
    
    complaintData.diagnoses.forEach(dx => {
      let currentOdds = probToOdds(dx.baseProb);
      qualChanges[dx.id] = [];
      
      Object.entries(answers).forEach(([questionId, answer]) => {
        const question = complaintData.questions.find(q => q.id === questionId);
        if (!question) return;
        
        const effect = question.effects[answer];
        if (!effect || !effect[dx.id]) return;
        
        const dxEffect = effect[dx.id];
        
        // Apply quantitative LR if available
        if (typeof dxEffect.lr === 'number' && dxEffect.lr > 0) {
          currentOdds = currentOdds * dxEffect.lr;
        }
        
        // Track and optionally apply qualitative changes
        if (dxEffect.qualitative) {
          qualChanges[dx.id].push({
            question: question.text,
            effect: dxEffect.qualitative,
            answer
          });
          
          // Apply assumed LR when toggle is enabled
          if (includeQualitative) {
            const assumedLR = QUALITATIVE_LR_ASSUMPTIONS[dxEffect.qualitative];
            if (assumedLR && assumedLR !== 1.0) {
              currentOdds = currentOdds * assumedLR;
            }
          }
        }
      });
      
      probs[dx.id] = Math.min(0.99, Math.max(0.001, oddsToProbability(currentOdds)));
    });
    
    return { probabilities: probs, qualitativeChanges: qualChanges };
  }, [complaintData, answers, includeQualitative]);

  const { probabilities, qualitativeChanges } = useMemo(() => calculateProbabilities(), [calculateProbabilities]);

  // Get questions for current view
  const getVisibleQuestions = () => {
    if (!complaintData) return [];
    if (showAllQuestions) return complaintData.questions;
    return complaintData.questions.filter(q => q.tier === currentTier);
  };

  // Count questions per tier
  const getQuestionsPerTier = () => {
    if (!complaintData) return {};
    const counts = { 1: 0, 2: 0, 3: 0 };
    complaintData.questions.forEach(q => {
      counts[q.tier] = (counts[q.tier] || 0) + 1;
    });
    return counts;
  };

  // Get relevant calculators
  const getRelevantCalculators = () => {
    if (!selectedComplaint) return [];
    return Object.entries(clinicalCalculators)
      .filter(([key, calc]) => calc.indication === selectedComplaint)
      .map(([key, calc]) => ({ key, ...calc }));
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const resetInterview = () => {
    setAnswers({});
    setCurrentTier(1);
  };

  const selectComplaint = (complaint) => {
    setSelectedComplaint(complaint);
    setAnswers({});
    setCurrentTier(1);
  };

  const exportSummary = () => {
    const summary = {
      timestamp: new Date().toISOString(),
      complaint: complaintData.name,
      answers: answers,
      probabilities: probabilities,
      qualitativeFindings: qualitativeChanges,
      includeQualitativeInProbabilities: includeQualitative,
      qualitativeLRAssumptions: includeQualitative ? QUALITATIVE_LR_ASSUMPTIONS : null
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clinical-assessment-${complaintData.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyNote = () => {
    const note = generateClinicalNote(complaintData, answers, probabilities, qualitativeChanges, includeQualitative);
    navigator.clipboard.writeText(note);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'moderate': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const getSeverityBorderColor = (severity) => {
    switch (severity) {
      case 'critical': return 'border-red-300';
      case 'high': return 'border-orange-300';
      case 'moderate': return 'border-yellow-300';
      default: return 'border-green-300';
    }
  };

  const getProbabilityColor = (prob) => {
    if (prob >= 0.5) return 'bg-red-500';
    if (prob >= 0.3) return 'bg-orange-500';
    if (prob >= 0.15) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const getProbabilityTextColor = (prob) => {
    if (prob >= 0.5) return 'text-red-600';
    if (prob >= 0.3) return 'text-orange-600';
    if (prob >= 0.15) return 'text-yellow-600';
    return 'text-blue-600';
  };

  const getEffectDisplay = (effects, answer) => {
    if (!effects || !effects[answer]) return null;
    const effect = effects[answer];
    const parts = [];
    
    Object.entries(effect).forEach(([dxId, dxEffect]) => {
      if (dxEffect.lr) {
        const lr = dxEffect.lr;
        if (lr > 1) {
          parts.push({ dx: dxId, type: 'up', value: `LR+ ${lr.toFixed(1)}` });
        } else if (lr < 1) {
          parts.push({ dx: dxId, type: 'down', value: `LR- ${lr.toFixed(2)}` });
        }
      } else if (dxEffect.qualitative) {
        parts.push({ dx: dxId, type: 'qual', value: dxEffect.qualitative });
      }
    });
    
    return parts;
  };

  // ==================== COMPLAINT SELECTION SCREEN ====================
  if (!selectedComplaint) {
    return (
      <div className="min-h-screen bg-slate-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">Clinical Decision Support</h1>
            <p className="text-slate-600">High-Entropy Interview Guide</p>
            <p className="text-sm text-slate-500 mt-2">Evidence-based questions with likelihood ratios from peer-reviewed literature</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {Object.entries(clinicalData).map(([key, data]) => {
              const IconComponent = iconMap[data.icon] || Activity;
              return (
                <button
                  key={key}
                  onClick={() => selectComplaint(key)}
                  className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all text-left"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                      <IconComponent className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="font-semibold text-slate-800 text-sm">{data.name}</h2>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-2">{data.primaryObjective}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">{data.questions?.length || 0} questions</span>
                    <ArrowRight className="w-4 h-4 text-blue-600" />
                  </div>
                </button>
              );
            })}
          </div>
          
          <div className="mt-8 p-4 bg-slate-100 rounded-xl">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-slate-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-slate-700 text-sm">Evidence Sources</p>
                <p className="text-xs text-slate-500 mt-1">
                  JAMA Rational Clinical Examination series • McGee's Evidence-Based Physical Diagnosis • 
                  Validated clinical decision rules (Ottawa SAH, Wells, HEART, HINTS, CAM, Glasgow-Blatchford, CURB-65)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const visibleQuestions = getVisibleQuestions();
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = complaintData.questions.length;
  const tierCounts = getQuestionsPerTier();
  const relevantCalculators = getRelevantCalculators();

  // ==================== MAIN INTERVIEW SCREEN ====================
  return (
    <div className="min-h-screen bg-slate-50 print:bg-white" ref={printRef}>
      {/* Calculator Modal */}
      {activeCalculator && (
        <CalculatorModal
          calculator={activeCalculator}
          onClose={() => setActiveCalculator(null)}
        />
      )}
      
      {/* Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Clinical Note</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyNote}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={() => setShowNoteModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4">
              <pre className="whitespace-pre-wrap text-sm text-slate-700 font-mono bg-slate-50 p-4 rounded-lg">
                {generateClinicalNote(complaintData, answers, probabilities, qualitativeChanges, includeQualitative)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 print:static">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => setSelectedComplaint(null)}
                className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg transition-colors print:hidden"
              >
                <ChevronDown className="w-5 h-5 text-slate-600 rotate-90" />
              </button>
              <div>
                <h1 className="font-bold text-slate-800 text-sm sm:text-base">{complaintData.name}</h1>
                <p className="text-xs text-slate-500">{answeredCount}/{totalQuestions} answered</p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 print:hidden">
              <button
                onClick={() => setShowEvidence(!showEvidence)}
                className={`hidden sm:flex items-center gap-1 px-2 py-1.5 text-xs rounded-lg transition-colors ${
                  showEvidence ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                Evidence
              </button>
              <button
                onClick={() => setShowNoteModal(true)}
                className="flex items-center gap-1 px-2 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
                title="Generate Note"
              >
                <FileText className="w-3 h-3" />
                <span className="hidden sm:inline">Note</span>
              </button>
              <button
                onClick={exportSummary}
                className="flex items-center gap-1 px-2 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
                title="Export JSON"
              >
                <Download className="w-3 h-3" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1 px-2 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
                title="Print"
              >
                <Printer className="w-3 h-3" />
                <span className="hidden sm:inline">Print</span>
              </button>
              <button
                onClick={resetInterview}
                className="flex items-center gap-1 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Questions Panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Objective */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 sm:p-4">
              <div className="flex items-start gap-2 sm:gap-3">
                <Info className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-blue-800 text-sm">Primary Objective</p>
                  <p className="text-xs sm:text-sm text-blue-700">{complaintData.primaryObjective}</p>
                  {complaintData.evidence && (
                    <p className="text-xs text-blue-600 mt-1">Source: {complaintData.evidence}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Calculators */}
            {relevantCalculators.length > 0 && (
              <div className="flex flex-wrap gap-2 print:hidden">
                <span className="text-xs text-slate-500 self-center">Calculators:</span>
                {relevantCalculators.map(calc => (
                  <button
                    key={calc.key}
                    onClick={() => setActiveCalculator(calc)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                  >
                    <Calculator className="w-3 h-3" />
                    {calc.name}
                  </button>
                ))}
              </div>
            )}

            {/* Tier Navigation */}
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap print:hidden">
              {[1, 2, 3].map(tier => (
                tierCounts[tier] > 0 && (
                  <button
                    key={tier}
                    onClick={() => { setCurrentTier(tier); setShowAllQuestions(false); }}
                    className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                      currentTier === tier && !showAllQuestions
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="sm:hidden">T{tier}</span>
                    <span className="hidden sm:inline">
                      Tier {tier}: {tier === 1 ? 'Life-Threats' : tier === 2 ? 'Characterize' : 'Risk Stratify'}
                    </span>
                    <span className="ml-1 text-xs opacity-70">({tierCounts[tier]})</span>
                  </button>
                )
              ))}
              <button
                onClick={() => setShowAllQuestions(true)}
                className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  showAllQuestions
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                All
              </button>
            </div>

            {/* Questions */}
            <div className="space-y-3">
              {visibleQuestions.map((question) => {
                const isAnswered = answers[question.id] !== undefined;
                const currentAnswer = answers[question.id];
                const effectsYes = getEffectDisplay(question.effects, 'yes');
                const effectsNo = getEffectDisplay(question.effects, 'no');
                
                return (
                  <div
                    key={question.id}
                    className={`bg-white rounded-xl border ${
                      isAnswered ? 'border-green-200 bg-green-50/30' : 'border-slate-200'
                    } p-3 sm:p-4 print:border-slate-300`}
                  >
                    <div className="flex items-start gap-2 sm:gap-3">
                      <div className={`p-1 sm:p-1.5 rounded-lg flex-shrink-0 ${
                        question.category === 'history' ? 'bg-purple-100' : 'bg-teal-100'
                      }`}>
                        {question.category === 'history' ? (
                          <ClipboardList className={`w-3 h-3 sm:w-4 sm:h-4 text-purple-600`} />
                        ) : (
                          <Stethoscope className="w-3 h-3 sm:w-4 sm:h-4 text-teal-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 sm:gap-2 mb-1 flex-wrap">
                          <span className={`text-xs px-1.5 sm:px-2 py-0.5 rounded-full ${
                            question.tier === 1 ? 'bg-red-100 text-red-700' :
                            question.tier === 2 ? 'bg-orange-100 text-orange-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            T{question.tier}
                          </span>
                          <span className="text-xs text-slate-500 capitalize">{question.category}</span>
                          {question.qualitative && (
                            <span className="text-xs px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700">
                              Qualitative
                            </span>
                          )}
                        </div>
                        <p className="font-medium text-slate-800 text-sm sm:text-base mb-1 sm:mb-2">{question.text}</p>
                        
                        {showEvidence && question.evidence && (
                          <p className="text-xs text-slate-500 mb-2 sm:mb-3">{question.evidence}</p>
                        )}
                        
                        <div className="flex flex-wrap gap-2 items-center print:hidden">
                          <button
                            onClick={() => handleAnswer(question.id, 'yes')}
                            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                              currentAnswer === 'yes'
                                ? 'bg-green-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => handleAnswer(question.id, 'no')}
                            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                              currentAnswer === 'no'
                                ? 'bg-red-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            No
                          </button>
                          {isAnswered && (
                            <button
                              onClick={() => {
                                const newAnswers = { ...answers };
                                delete newAnswers[question.id];
                                setAnswers(newAnswers);
                              }}
                              className="px-2 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-600 transition-colors"
                            >
                              Clear
                            </button>
                          )}
                          
                          {isAnswered && (
                            <div className="flex flex-wrap gap-1 ml-auto">
                              {(currentAnswer === 'yes' ? effectsYes : effectsNo)?.map((eff, idx) => (
                                <span
                                  key={idx}
                                  className={`text-xs px-1.5 py-0.5 rounded ${
                                    eff.type === 'up' ? 'bg-red-100 text-red-700' :
                                    eff.type === 'down' ? 'bg-green-100 text-green-700' :
                                    'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {eff.type === 'qual' ? `↗ ${eff.value}` : eff.value}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        {/* Print-only answer display */}
                        {isAnswered && (
                          <div className="hidden print:block mt-2">
                            <span className={`text-sm font-medium ${currentAnswer === 'yes' ? 'text-green-700' : 'text-red-700'}`}>
                              Answer: {currentAnswer.toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Not Useful Section */}
            {complaintData.notUseful && complaintData.notUseful.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 sm:p-4">
                <div className="flex items-start gap-2 sm:gap-3">
                  <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-amber-800 text-sm mb-2">⚠️ NOT USEFUL (LR ~1)</p>
                    <ul className="text-xs sm:text-sm text-amber-700 space-y-1">
                      {complaintData.notUseful.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Decision Rules */}
            {complaintData.decisionRules && complaintData.decisionRules.length > 0 && (
              <div className="bg-slate-100 rounded-xl p-3 sm:p-4">
                <p className="font-medium text-slate-800 text-sm mb-3">📋 Clinical Decision Rules</p>
                <div className="space-y-3">
                  {complaintData.decisionRules.map((rule, idx) => (
                    <div key={idx} className="bg-white rounded-lg p-3 border border-slate-200">
                      <p className="font-medium text-slate-700 text-sm">{rule.name}</p>
                      <p className="text-xs text-slate-500 mb-1">{rule.description}</p>
                      <p className="text-xs sm:text-sm text-slate-600">{rule.interpretation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Diagnosis Panel */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 lg:sticky lg:top-20">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h2 className="font-bold text-slate-800 text-sm sm:text-base">Diagnostic Probabilities</h2>
              </div>
              
              {/* Qualitative Toggle */}
              <div className="mb-3 p-2 bg-slate-50 rounded-lg">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeQualitative}
                    onChange={(e) => setIncludeQualitative(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <span className="text-xs font-medium text-slate-700">Include qualitative findings</span>
                </label>
                {includeQualitative && (
                  <p className="text-xs text-amber-600 mt-1 ml-6">
                    ⚠️ Using assumed LRs: emergency=5, diagnostic=10, increases=2, decreases=0.5
                  </p>
                )}
              </div>
              
              <div className="space-y-2 sm:space-y-3">
                {complaintData.diagnoses
                  .sort((a, b) => (probabilities[b.id] || b.baseProb) - (probabilities[a.id] || a.baseProb))
                  .map((dx) => {
                    const prob = probabilities[dx.id] || dx.baseProb;
                    const baseProb = dx.baseProb;
                    const changed = Math.abs(prob - baseProb) > 0.01;
                    const increased = prob > baseProb;
                    const qualChanges = qualitativeChanges[dx.id] || [];
                    
                    return (
                      <div
                        key={dx.id}
                        className={`border rounded-lg p-2 sm:p-3 transition-colors ${getSeverityBorderColor(dx.severity)}`}
                      >
                        <div className="flex items-center justify-between mb-1 sm:mb-2">
                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getSeverityColor(dx.severity)}`} />
                            <span className="font-medium text-slate-700 text-xs sm:text-sm truncate">{dx.name}</span>
                          </div>
                          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                            {changed && (
                              <span className={`text-xs ${increased ? 'text-red-500' : 'text-green-500'}`}>
                                {increased ? '↑' : '↓'}
                              </span>
                            )}
                            <span className={`font-bold text-xs sm:text-sm ${getProbabilityTextColor(prob)}`}>
                              {(prob * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        
                        <div className="relative h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`absolute left-0 top-0 h-full transition-all duration-300 ${getProbabilityColor(prob)}`}
                            style={{ width: `${Math.min(100, prob * 100)}%` }}
                          />
                          <div
                            className="absolute top-0 w-0.5 h-full bg-slate-400"
                            style={{ left: `${Math.min(100, baseProb * 100)}%` }}
                          />
                        </div>
                        
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-slate-400">Base: {(baseProb * 100).toFixed(1)}%</span>
                          <div className="flex items-center gap-1">
                            {includeQualitative && qualChanges.length > 0 && (
                              <span className="text-xs text-purple-500" title="Includes qualitative assumptions">~</span>
                            )}
                            <span className="text-xs text-slate-500 capitalize">{dx.severity}</span>
                          </div>
                        </div>
                        
                        {qualChanges.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-slate-100">
                            <p className="text-xs text-slate-500 mb-1">Qualitative:</p>
                            <div className="flex flex-wrap gap-1">
                              {qualChanges.map((qc, idx) => (
                                <span
                                  key={idx}
                                  className={`text-xs px-1.5 py-0.5 rounded ${
                                    qc.effect === 'increases' || qc.effect === 'emergency' || qc.effect === 'diagnostic'
                                      ? 'bg-red-50 text-red-600'
                                      : qc.effect === 'decreases'
                                      ? 'bg-green-50 text-green-600'
                                      : 'bg-slate-50 text-slate-600'
                                  }`}
                                >
                                  {qc.effect === 'emergency' && '🚨 '}
                                  {qc.effect}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>

              {/* Legend */}
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-slate-200">
                <p className="text-xs text-slate-500 mb-2">Severity:</p>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {['critical', 'high', 'moderate', 'low'].map(sev => (
                    <div key={sev} className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${getSeverityColor(sev)}`} />
                      <span className="text-xs text-slate-500 capitalize">{sev}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-3 p-2 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">
                  {includeQualitative ? (
                    <>
                      <strong className="text-purple-600">Qualitative mode:</strong> Rankings include assumed LRs for qualitative findings. Use for hypothesis generation; actual LRs may differ.
                    </>
                  ) : (
                    <>
                      <strong>Quantitative only:</strong> Probabilities update only for findings with documented LRs. Toggle above to include qualitative findings.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="border-t border-slate-200 bg-white mt-8 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <p className="text-xs text-slate-500 text-center">
            For educational purposes. Clinical judgment should always supplement decision rules.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClinicalDecisionSupport;
