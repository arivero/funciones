// Properties of the relation and the proposed optimal repair towards a target.
import { TARGETS, type Pair, type Properties, type Repair, type Target } from "./repair.ts";

export const REPAIR_STYLE = {
  retained: { stroke: "#15803d", dash: undefined, cell: "bg-green-100" },
  deleted: { stroke: "#dc2626", dash: "8 6", cell: "bg-red-100" },
  added: { stroke: "#2563eb", dash: "2 5", cell: "bg-blue-100" },
};
export type EdgeStatus = keyof typeof REPAIR_STYLE;

const text = {
  es: {
    properties: "Propiedades (cada una por separado)",
    yes: "sí",
    no: "no",
    singleValued: "Univaluada: cada elemento de A tiene como mucho una imagen",
    total: "Total: cada elemento de A tiene al menos una imagen",
    injective: "Inyectiva: cada elemento de B tiene como mucho una preimagen",
    surjective: "Suprayectiva: cada elemento de B tiene al menos una preimagen",
    repairTo: "Reparar hasta obtener",
    none: "(sin reparación)",
    targets: {
      partialFunction: "función parcial",
      totalFunction: "función total",
      partialInjection: "inyección parcial",
      totalInjection: "inyección total",
      bijection: "biyección",
    },
    reasons: {
      emptyCodomain: "Imposible: A no es vacío y B es vacío.",
      tooManyInputs: "Imposible: A tiene más elementos que B.",
      unequalSizes: "Imposible: A y B tienen distinto número de elementos.",
    },
    distance: "Mínimo de cambios (añadir o borrar un par cuesta 1)",
    proposal:
      "Es una propuesta: la relación no se modifica. Se muestra una reparación óptima; puede haber otras.",
    retained: "Se conservan (línea continua)",
    deleted: "Se borran (línea discontinua)",
    added: "Se añaden (línea punteada)",
    certificate: "Certificado de optimalidad",
    matching: "Emparejamiento (pares de R sin elementos repetidos)",
    cover: "Cubierta de vértices (toca todos los pares de R)",
    bound:
      "Cada par de un emparejamiento necesita su propio elemento de la cubierta. Como ambos tienen el mismo tamaño, ningún emparejamiento es mayor.",
  },
  en: {
    properties: "Properties (each one on its own)",
    yes: "yes",
    no: "no",
    singleValued: "Single-valued: each element of A has at most one image",
    total: "Total: each element of A has at least one image",
    injective: "Injective: each element of B has at most one preimage",
    surjective: "Surjective: each element of B has at least one preimage",
    repairTo: "Repair towards",
    none: "(no repair)",
    targets: {
      partialFunction: "partial function",
      totalFunction: "total function",
      partialInjection: "partial injection",
      totalInjection: "total injection",
      bijection: "bijection",
    },
    reasons: {
      emptyCodomain: "Impossible: A is not empty and B is empty.",
      tooManyInputs: "Impossible: A has more elements than B.",
      unequalSizes: "Impossible: A and B have different numbers of elements.",
    },
    distance: "Minimum number of edits (adding or deleting a pair costs 1)",
    proposal:
      "This is a proposal: the relation is left as it is. One optimal repair is shown; there may be others.",
    retained: "Retained (solid line)",
    deleted: "Deleted (dashed line)",
    added: "Added (dotted line)",
    certificate: "Certificate of optimality",
    matching: "Matching (pairs of R with no repeated element)",
    cover: "Vertex cover (touches every pair of R)",
    bound:
      "Each pair of a matching needs its own element of the cover. Both have the same size, so no matching is larger.",
  },
};

interface Props {
  lang: "es" | "en";
  leftSet: string[];
  rightSet: string[];
  properties: Properties;
  target: Target | "";
  onTarget: (target: Target | "") => void;
  result: Repair | null;
}

export default function RepairPanel(props: Props) {
  const { lang, leftSet, rightSet, properties, target, onTarget, result } = props;
  const t = text[lang];
  const list = (pairs: Pair[]) =>
    pairs.length ? pairs.map(([a, b]) => `(${leftSet[a]}, ${rightSet[b]})`).join(" ") : "∅";

  return (
    <div className="mt-8 border border-gray-300 shadow-sm rounded-lg p-4 space-y-3">
      <div>
        <h3 className="font-semibold">{t.properties}</h3>
        <ul>
          {(["singleValued", "total", "injective", "surjective"] as const).map((p) => (
            <li key={p}>
              {t[p]}: <strong>{properties[p] ? t.yes : t.no}</strong>
            </li>
          ))}
        </ul>
      </div>

      <label className="block font-semibold">
        {t.repairTo}{" "}
        <select
          className="border rounded px-2 py-1 font-normal"
          value={target}
          onChange={(e) => onTarget(e.target.value as Target | "")}
        >
          <option value="">{t.none}</option>
          {TARGETS.map((k) => (
            <option key={k} value={k}>
              {t.targets[k]}
            </option>
          ))}
        </select>
      </label>

      {result && !result.possible && <p>{t.reasons[result.reason]}</p>}

      {result && result.possible && (
        <>
          <p>
            {t.distance}: <strong>{result.distance}</strong>
          </p>
          <ul>
            {(["retained", "deleted", "added"] as const).map((s) => (
              <li key={s} style={{ color: REPAIR_STYLE[s].stroke }}>
                {t[s]}: {list(result[s])}
              </li>
            ))}
          </ul>
          <p className="text-sm italic">{t.proposal}</p>
          {result.certificate && (
            <div>
              <h4 className="font-semibold">{t.certificate}</h4>
              <p>
                {t.matching}, {result.certificate.matching.length}:{" "}
                {list(result.certificate.matching)}
              </p>
              <p>
                {t.cover},{" "}
                {result.certificate.cover.left.length + result.certificate.cover.right.length}:{" "}
                {[
                  ...result.certificate.cover.left.map((a) => `${leftSet[a]} (A)`),
                  ...result.certificate.cover.right.map((b) => `${rightSet[b]} (B)`),
                ].join(", ") || "∅"}
              </p>
              <p className="text-sm">{t.bound}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
