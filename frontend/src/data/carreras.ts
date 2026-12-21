import type { Carrera } from "../types";

export const carreras: Carrera[] = [
  { id: "ISftw", nombre: "Ing. en Software" },
  { id: "IDsr", nombre: "Ing. en Desarrollo" },
  { id: "IEInd", nombre: "Ing. Electrónica Industrial" },
  { id: "ICmp", nombre: "Ing. Computación" },
  { id: "IRMca", nombre: "Ing. Robótica y Mecatrónica" },
  { id: "IElec", nombre: "Ing. Electricista" },
  { id: "ISftwS", nombre: "Ing. en Software (Semiescolarizado)" },
  { id: "IDsrS", nombre: "Ing. en Desarrollo (Semiescolarizado)" },
  { id: "IEIndS", nombre: "Ing. Electrónica Industrial (Semiescolarizado)" },
  { id: "ICmpS", nombre: "Ing. Computación (Semiescolarizado)" },
  { id: "IRMcaS", nombre: "Ing. Robótica y Mecatrónica (Semiescolarizado)" },
  { id: "IElecS", nombre: "Ing. Electricista (Semiescolarizado)" },
];

export function nombreCarrera(id: string): string {
  return carreras.find((c) => c.id === id)?.nombre ?? "Carrera no disponible";
}
