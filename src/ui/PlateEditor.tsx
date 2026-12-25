import { PARTS, partOf, type Part } from '../engine/plate';
import { additions, plateFoods, type MealRequest, type OwnPlate, type PlateFood } from '../engine/suggest';
import { PART_NAMES } from './PlatePicture';

interface Props {
  plate: OwnPlate;
  request: MealRequest;
  onChange: (plate: OwnPlate) => void;
}

const nameOf = (i: { name: string }) => i.name.split(/[,(]/)[0]!.trim();
const GROUPS: [Part | null, string][] = [...PARTS.map((p): [Part, string] => [p, PART_NAMES[p]]), [null, 'Extras']];

/** Resize, swap, add and take away foods. Only changes the recipe can follow are offered. */
export function PlateEditor({ plate, request, onChange }: Props) {
  const foods = plateFoods(plate, request);
  const more = additions(plate, request);

  /** Change one food, or take it off with null. A side left with nothing goes too. */
  const change = (f: PlateFood, to: { food?: string; grams?: number } | null) =>
    onChange(plate.map((d, i) => (i !== f.dish ? d : {
      ...d, foods: d.foods.flatMap((x) => (x.slot !== f.slot ? [x] : to ? [{ ...x, ...to }] : [])),
    })).filter((d) => d.foods.length > 0));

  return (
    <div className="editor">
      {GROUPS.map(([part, title]) => {
        const mine = foods.filter((f) => partOf(f.ingredient) === part);
        const add = more.filter((a) => a.part === part);
        if (!mine.length && !add.length) return null;
        return (
          <div className="group" role="group" aria-label={title} key={title}>
            <h3>{part && <span className={`dot ${part}`} aria-hidden="true" />}{title}</h3>
            {mine.map((f) => {
              const name = nameOf(f.ingredient);
              const less = f.grams - f.step;
              const removes = less < f.min;
              return (
                <div className="food" key={`${f.dish}-${f.slot}`}>
                  {f.swaps.length > 1 ? (
                    <select aria-label={`Swap ${name}`} value={f.ingredient.id} onChange={(e) => change(f, { food: e.target.value })}>
                      {f.swaps.map((s) => <option key={s.id} value={s.id}>{nameOf(s)}</option>)}
                    </select>
                  ) : <span>{name}</span>}
                  <button type="button" aria-label={removes ? `Take off ${name}` : `Less ${name}`} disabled={removes && !f.removable}
                    onClick={() => change(f, removes ? null : { grams: less })}>{removes && f.removable ? '✕' : '−'}</button>
                  <output aria-label={`${name}, grams`}>{f.grams} g</output>
                  <button type="button" aria-label={`More ${name}`} disabled={f.grams >= f.max} onClick={() => change(f, { grams: Math.min(f.max, f.grams + f.step) })}>+</button>
                </div>
              );
            })}
            {add.length > 0 && (
              <div className="chips">
                {add.map((a) => <button type="button" className="chip" key={a.label} onClick={() => onChange(a.plate)}>+ {a.label}</button>)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
