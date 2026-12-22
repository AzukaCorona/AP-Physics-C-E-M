// Unit numbers follow the College Board course description.
const COURSE = [
  {
    "id": "unit1",
    "label": "Unit 8",
    "title": "Electric Charges, Fields, and Gauss's Law",
    "lessons": [
      {
        "id": "unit1_lesson1",
        "name": "8.1 Charge Quantization & Matter"
      },
      {
        "id": "unit1_lesson2",
        "name": "8.2 Coulomb's Law Scaling"
      },
      {
        "id": "unit1_lesson3",
        "name": "8.3 Coulomb's Law Practice"
      },
      {
        "id": "unit1_lesson4",
        "name": "8.4 Electric Fields & Field Lines"
      },
      {
        "id": "unit1_lesson5",
        "name": "8.5 Point Charge Electric Fields"
      },
      {
        "id": "unit1_lesson6",
        "name": "8.6 Continuous Charge Distributions Intro"
      },
      {
        "id": "unit1_lesson7",
        "name": "8.7 Electric Fields Practice"
      },
      {
        "id": "unit1_lesson8",
        "name": "8.8 Electric Flux Intuition"
      },
      {
        "id": "unit1_lesson9",
        "name": "8.9 Gauss's Law Statement & Symmetry"
      },
      {
        "id": "unit1_lesson10",
        "name": "8.10 Gauss's Law Practice"
      }
    ]
  },
  {
    "id": "unit2",
    "label": "Unit 9",
    "title": "Electric Potential",
    "lessons": [
      {
        "id": "unit2_lesson1",
        "name": "9.1 Potential Energy vs Potential"
      },
      {
        "id": "unit2_lesson2",
        "name": "9.2 Potential of Point Charges"
      },
      {
        "id": "unit2_lesson3",
        "name": "9.3 Potential & Field Graph Analysis"
      },
      {
        "id": "unit2_lesson4",
        "name": "9.4 Potential Gradients (E = -∇V)"
      },
      {
        "id": "unit2_lesson5",
        "name": "9.5 Energy Conservation in Fields"
      },
      {
        "id": "unit2_lesson6",
        "name": "9.6 Electric Potential Practice"
      }
    ]
  },
  {
    "id": "unit3",
    "label": "Unit 10",
    "title": "Conductors and Capacitors",
    "lessons": [
      {
        "id": "unit3_lesson1",
        "name": "10.1 Conductors in Electrostatic Equilibrium"
      },
      {
        "id": "unit3_lesson2",
        "name": "10.2 Conductor Boundaries & Shielding"
      },
      {
        "id": "unit3_lesson3",
        "name": "10.3 Capacitance Geometry C = Q/V"
      },
      {
        "id": "unit3_lesson4",
        "name": "10.4 Deriving Capacitor Configurations"
      },
      {
        "id": "unit3_lesson5",
        "name": "10.5 Q vs V Graph Analysis"
      },
      {
        "id": "unit3_lesson6",
        "name": "10.6 Capacitor Networks & Stored Energy"
      },
      {
        "id": "unit3_lesson7",
        "name": "10.7 Dielectric Polarization"
      },
      {
        "id": "unit3_lesson8",
        "name": "10.8 Dielectrics Practice"
      }
    ]
  },
  {
    "id": "unit4",
    "label": "Unit 11",
    "title": "Electric Circuits",
    "lessons": [
      {
        "id": "unit4_lesson1",
        "name": "11.1 Microscopic Current & Drift Velocity"
      },
      {
        "id": "unit4_lesson2",
        "name": "11.2 Resistance, Resistivity, & Ohm's Law"
      },
      {
        "id": "unit4_lesson3",
        "name": "11.3 Electrical Power & Dissipation"
      },
      {
        "id": "unit4_lesson4",
        "name": "11.4 DC Circuits & Terminal Voltage"
      },
      {
        "id": "unit4_lesson5",
        "name": "11.5 Steady-State DC Circuits Practice"
      },
      {
        "id": "unit4_lesson6",
        "name": "11.6 Kirchhoff's Rules"
      },
      {
        "id": "unit4_lesson7",
        "name": "11.7 RC Circuits"
      }
    ]
  },
  {
    "id": "unit5",
    "label": "Unit 12",
    "title": "Magnetic Fields and Electromagnetism",
    "lessons": [
      {
        "id": "unit5_lesson10",
        "name": "12.1 Magnetic Fields & Dipoles"
      },
      {
        "id": "unit5_lesson11",
        "name": "12.2 Field Lines & Page Notation"
      },
      {
        "id": "unit5_lesson12",
        "name": "12.3 Field Vectors & Superposition"
      },
      {
        "id": "unit5_lesson1",
        "name": "12.4 Magnetic Lorentz Force on Charges"
      },
      {
        "id": "unit5_lesson2",
        "name": "12.5 Cyclotron Motion & Velocity Selectors"
      },
      {
        "id": "unit5_lesson3",
        "name": "12.6 Magnetic Forces Practice"
      },
      {
        "id": "unit5_lesson4",
        "name": "12.7 Magnetic Force on Current-Carrying Wires"
      },
      {
        "id": "unit5_lesson5",
        "name": "12.8 Torque on Current Loops & Dipoles"
      },
      {
        "id": "unit5_lesson6",
        "name": "12.9 The Biot-Savart Law"
      },
      {
        "id": "unit5_lesson7",
        "name": "12.10 Ampère's Law & Symmetry"
      },
      {
        "id": "unit5_lesson13",
        "name": "12.11 Amperian Loops & Field Graphs"
      },
      {
        "id": "unit5_lesson8",
        "name": "12.12 Biot-Savart & Ampère's Law Practice"
      },
      {
        "id": "unit5_lesson9",
        "name": "12.13 The Hall Effect"
      }
    ]
  },
  {
    "id": "unit6",
    "label": "Unit 13",
    "title": "Electromagnetic Induction",
    "lessons": [
      {
        "id": "unit6_lesson1",
        "name": "13.1 Magnetic Flux & Faraday's Law"
      },
      {
        "id": "unit6_lesson2",
        "name": "13.2 Lenz's Law Direction Intuition"
      },
      {
        "id": "unit6_lesson3",
        "name": "13.3 Motional EMF & Braking"
      },
      {
        "id": "unit6_lesson4",
        "name": "13.4 Self-Inductance & Inductors"
      },
      {
        "id": "unit6_lesson5",
        "name": "13.5 LR Circuit Transients"
      },
      {
        "id": "unit6_lesson6",
        "name": "13.6 Electromagnetic Induction Practice"
      },
      {
        "id": "unit6_lesson7",
        "name": "13.7 Mutual Inductance"
      },
      {
        "id": "unit6_lesson8",
        "name": "13.8 LC Circuits"
      }
    ]
  }
];
