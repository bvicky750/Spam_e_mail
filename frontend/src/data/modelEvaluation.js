/**
 * Verified evaluation metadata for SMS Shield (Complement Naive Bayes + TF-IDF).
 *
 * STRICT DATA INTEGRITY POLICY:
 * - Only verified numbers supplied from the original test-split evaluation and
 *   dataset counts are populated.
 * - Unstored metrics (overall accuracy, Ham class precision/recall/F1, macro/weighted
 *   averages, and the 2x2 confusion matrix counts) are explicitly set to null so
 *   the UI never fabricates values.
 */

export const MODEL_EVALUATION = {
  selectedAlgorithm: 'Complement Naive Bayes',
  featureExtraction: 'TF-IDF Vectorizer',
  modelFile: 'spam_model.pkl',
  evaluationMethod: 'Stratified train-test split (80/20)',
  randomState: 42,
  sourceNote:
    'Spam-class metrics below come from the verified test-split evaluation of Complement Naive Bayes on the UCI SMS Spam Collection. Detailed report artifacts (confusion matrix, Ham-class metrics, overall accuracy) are not stored in the repository.',

  // Verified Spam-class test-split metrics (0–1 scale)
  spamMetrics: {
    precision: 0.97,
    recall: 0.93,
    f1: 0.9488,
  },

  // Explicitly unavailable artifacts (DO NOT invent)
  accuracy: null,
  hamMetrics: null,
  macroAvg: null,
  weightedAvg: null,
  confusionMatrix: null,

  // Algorithms compared during model selection (no unverified competitor scores invented)
  comparedAlgorithms: [
    {
      name: 'Complement Naive Bayes',
      selected: true,
      note: 'Selected based on evaluated spam F1-score (0.9488).',
    },
    {
      name: 'Multinomial Naive Bayes',
      selected: false,
      note: 'Evaluated as baseline probabilistic text classifier.',
    },
    {
      name: 'Logistic Regression',
      selected: false,
      note: 'Evaluated as discriminative linear text classifier.',
    },
  ],

  // Verified UCI SMS Spam Collection dataset totals
  dataset: {
    name: 'UCI SMS Spam Collection',
    total: 5572,
    ham: 4825,
    spam: 747,
    hamPct: (4825 / 5572) * 100, // ~86.59%
    spamPct: (747 / 5572) * 100, // ~13.41%
    // Verified fitted counts from spam_model.pkl via GET /model-info
    trainTotalFallback: 4457,
    trainHamFallback: 3859,
    trainSpamFallback: 598,
    testTotalDerived: 5572 - 4457, // 1,115
    testHamDerived: 4825 - 3859,   // 966
    testSpamDerived: 747 - 598,    // 149
  },
};
