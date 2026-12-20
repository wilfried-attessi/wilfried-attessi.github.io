// Aggregated synthetic results from analytics-case-studies/export_demo.py
const labData = {
  "pipeline": {
    "regular": {
      "received": 12140,
      "accepted": 11990,
      "excluded": {
        "malformed": 8,
        "invalid": 32,
        "duplicate": 90,
        "conflict": 20
      }
    },
    "retry": {
      "received": 13500,
      "accepted": 11990,
      "excluded": {
        "malformed": 8,
        "invalid": 32,
        "duplicate": 1450,
        "conflict": 20
      }
    },
    "schema": {
      "received": 13159,
      "accepted": 11935,
      "excluded": {
        "malformed": 64,
        "invalid": 940,
        "duplicate": 90,
        "conflict": 130
      }
    }
  },
  "fraud": {
    "history": 20043,
    "holdout": 9957,
    "positives": 108,
    "queues": [
      {
        "budget": 25,
        "model": {
          "found": 23,
          "false_alerts": 2,
          "missed": 85,
          "precision": 92.0,
          "recall": 21.3
        },
        "amount": {
          "found": 13,
          "false_alerts": 12,
          "missed": 95,
          "precision": 52.0,
          "recall": 12.04
        }
      },
      {
        "budget": 50,
        "model": {
          "found": 40,
          "false_alerts": 10,
          "missed": 68,
          "precision": 80.0,
          "recall": 37.04
        },
        "amount": {
          "found": 19,
          "false_alerts": 31,
          "missed": 89,
          "precision": 38.0,
          "recall": 17.59
        }
      },
      {
        "budget": 100,
        "model": {
          "found": 52,
          "false_alerts": 48,
          "missed": 56,
          "precision": 52.0,
          "recall": 48.15
        },
        "amount": {
          "found": 26,
          "false_alerts": 74,
          "missed": 82,
          "precision": 26.0,
          "recall": 24.07
        }
      },
      {
        "budget": 200,
        "model": {
          "found": 72,
          "false_alerts": 128,
          "missed": 36,
          "precision": 36.0,
          "recall": 66.67
        },
        "amount": {
          "found": 32,
          "false_alerts": 168,
          "missed": 76,
          "precision": 16.0,
          "recall": 29.63
        }
      }
    ]
  },
  "business": [
    {
      "category": "Home",
      "q": 1,
      "profit": 5120689,
      "sales": 24025299,
      "margin_pct": 21.31
    },
    {
      "category": "Tech",
      "q": 1,
      "profit": 3566177,
      "sales": 30096828,
      "margin_pct": 11.85
    },
    {
      "category": "Office",
      "q": 1,
      "profit": 2437210,
      "sales": 9792063,
      "margin_pct": 24.89
    },
    {
      "category": "Home",
      "q": 2,
      "profit": 5026491,
      "sales": 23075102,
      "margin_pct": 21.78
    },
    {
      "category": "Tech",
      "q": 2,
      "profit": 3563618,
      "sales": 29142369,
      "margin_pct": 12.23
    },
    {
      "category": "Office",
      "q": 2,
      "profit": 2410767,
      "sales": 9544079,
      "margin_pct": 25.26
    },
    {
      "category": "Home",
      "q": 3,
      "profit": 4851784,
      "sales": 22851513,
      "margin_pct": 21.23
    },
    {
      "category": "Tech",
      "q": 3,
      "profit": 3597149,
      "sales": 28432424,
      "margin_pct": 12.65
    },
    {
      "category": "Office",
      "q": 3,
      "profit": 2436861,
      "sales": 9499291,
      "margin_pct": 25.65
    },
    {
      "category": "Home",
      "q": 4,
      "profit": 5240478,
      "sales": 24781502,
      "margin_pct": 21.15
    },
    {
      "category": "Office",
      "q": 4,
      "profit": 2502017,
      "sales": 9860582,
      "margin_pct": 25.37
    },
    {
      "category": "Tech",
      "q": 4,
      "profit": 569295,
      "sales": 26748029,
      "margin_pct": 2.13
    }
  ]
};
