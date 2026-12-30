export const extendedBenchmark = {
  "cases": 40,
  "passed": 40,
  "stats": {
    "score": {
      "count": 772460,
      "max": 2.913225216616411e-13,
      "fail": 0
    },
    "alpha": {
      "count": 40,
      "max": 4.509947970632311e-12,
      "fail": 0
    },
    "r": {
      "count": 230,
      "max": 2.581934666068264e-12,
      "fail": 0
    },
    "corrected": {
      "count": 230,
      "max": 3.816225113695282e-12,
      "fail": 0
    },
    "spearman": {
      "count": 230,
      "max": 2.6645352591003757e-15,
      "fail": 0
    },
    "deleted": {
      "count": 210,
      "max": 4.440892098500626e-14,
      "fail": 0
    }
  },
  "edge": [
    {
      "name": "Near-zero alpha MSI: undefined",
      "pass": true
    },
    {
      "name": "Negative alpha remains legitimate",
      "pass": true
    },
    {
      "name": "Quoted semicolon CSV",
      "pass": true
    },
    {
      "name": "CSV retains blank record",
      "pass": true
    },
    {
      "name": "Malformed CSV rejects",
      "pass": true
    },
    {
      "name": "Safe spreadsheet text export",
      "pass": true
    },
    {
      "name": "Tie grouping deterministic",
      "pass": true
    },
    {
      "name": "JSON non-finite reason codes",
      "pass": true
    },
    {
      "name": "Configuration round trip + checksum",
      "pass": true
    },
    {
      "name": "Changed dataset rejected",
      "pass": true
    }
  ],
  "fails": []
};
