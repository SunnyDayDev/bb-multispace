import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { icons, nameErrors, type Collection, type Space } from "./spaces";

export interface Project {
  id: string;
  name: string;
  isPersonal?: boolean;
}
interface Props {
  current: Collection;
  projects: readonly Project[];
  save: (
    draft: Collection,
  ) => Promise<{ conflict: boolean; current: Collection }>;
}

function SpaceIconPicker({
  space,
  onChange,
}: {
  space: Space;
  onChange: (icon: Space["icon"]) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={`Icon for ${space.name.trim() || "new space"}: ${space.icon}`}
        title={space.icon}
        className="inline-flex h-9 items-center gap-2 rounded-md bg-muted px-3 hover:bg-state-hover focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Icon name={space.icon} className="size-4" aria-hidden="true" />
        <Icon
          name="ChevronDown"
          className="size-3.5 text-muted-foreground"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        mobileTitle="Choose icon"
        className="min-h-0 overflow-y-auto overscroll-contain md:max-h-[var(--radix-dropdown-menu-content-available-height)]"
        aria-label="Choose icon"
      >
        <div className="grid grid-cols-6 gap-1">
          {icons.map((icon) => (
            <DropdownMenuItem
              key={icon}
              role="menuitemradio"
              aria-checked={space.icon === icon}
              title={icon}
              textValue={icon}
              className="h-11 min-w-11 justify-center aria-checked:bg-accent aria-checked:ring-1 aria-checked:ring-inset aria-checked:ring-foreground/40 md:h-9 md:min-w-9"
              onSelect={() => {
                if (icon !== space.icon) onChange(icon);
              }}
            >
              <Icon name={icon} aria-hidden="true" />
              <span className="sr-only">{icon}</span>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Editor({ current, projects, save }: Props) {
  const [removing, setRemoving] = useState<string | null>(null);
  const [draft, setDraft] = useState<Collection | null>(null);
  const [confirmed, setConfirmed] = useState(current);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const latest = current.revision >= confirmed.revision ? current : confirmed;
  const value = draft ?? latest;
  const conflict = value.revision !== latest.revision;
  const errors = nameErrors(value.spaces);
  function change(spaces: Space[]) {
    setDraft({ ...value, spaces });
  }
  function update(i: number, patch: Partial<Space>) {
    change(value.spaces.map((s, n) => (n === i ? { ...s, ...patch } : s)));
  }
  async function submit() {
    setSaving(true);
    setFailed(false);
    try {
      const result = await save(value);
      setConfirmed(result.current);
      if (!result.conflict) setDraft(null);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }
  function move(i: number, by: number) {
    const spaces = [...value.spaces];
    spaces.splice(i + by, 0, ...spaces.splice(i, 1));
    change(spaces);
  }
  const action =
    "rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-40";
  return (
    <fieldset disabled={saving} className="flex min-w-0 flex-col gap-3">
      {value.spaces.map((space, i) => (
        <div
          key={space.id}
          className="flex flex-col gap-3 rounded-xl border p-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <SpaceIconPicker
              space={space}
              onChange={(icon) => update(i, { icon })}
            />
            <input
              aria-invalid={!!errors[i]}
              aria-label="Space name"
              placeholder="Space name"
              className="min-w-24 flex-1 rounded-md border bg-transparent px-3 py-1.5 text-sm"
              maxLength={80}
              value={space.name}
              onChange={(e) => update(i, { name: e.target.value })}
            />
            <button
              className={action}
              aria-label={`Move ${space.name} up`}
              disabled={!i}
              onClick={() => move(i, -1)}
            >
              ↑
            </button>
            <button
              className={action}
              aria-label={`Move ${space.name} down`}
              disabled={i === value.spaces.length - 1}
              onClick={() => move(i, 1)}
            >
              ↓
            </button>
          </div>
          {removing === space.id ? (
            <div className="flex items-center gap-2 text-sm">
              Remove this space? BB projects and threads will stay.
              <button className={action} onClick={() => setRemoving(null)}>
                Cancel
              </button>
              <button
                className={action}
                onClick={() => {
                  change(value.spaces.filter((s) => s.id !== space.id));
                  setRemoving(null);
                }}
              >
                Confirm removal
              </button>
            </div>
          ) : (
            <button
              aria-label={"Remove " + space.name}
              className="self-end text-xs text-muted-foreground hover:underline"
              onClick={() => setRemoving(space.id)}
            >
              Remove
            </button>
          )}
          {errors[i] && (
            <p role="alert" className="text-sm text-destructive">
              {errors[i]}
            </p>
          )}
          <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
            {space.projectIds
              .filter((id) => !projects.some((p) => p.id === id))
              .map((id) => (
                <button
                  className={action}
                  key={id}
                  onClick={() =>
                    update(i, {
                      projectIds: space.projectIds.filter(
                        (member) => member !== id,
                      ),
                    })
                  }
                >
                  Remove unavailable project
                </button>
              ))}
            {projects.map((p) => (
              <label
                key={p.id}
                className="flex cursor-pointer items-center gap-2 rounded-md bg-muted px-2 py-1 text-sm"
              >
                <input
                  type="checkbox"
                  checked={space.projectIds.includes(p.id)}
                  onChange={(e) =>
                    update(i, {
                      projectIds: e.target.checked
                        ? [...space.projectIds, p.id]
                        : space.projectIds.filter((id) => id !== p.id),
                    })
                  }
                />
                {p.name}
                {p.isPersonal ? " (built-in)" : ""}
              </label>
            ))}
          </div>
        </div>
      ))}
      {failed && (
        <p role="alert">
          Could not save spaces. Check the connection and project memberships.
        </p>
      )}
      {conflict && (
        <div role="alert">
          Spaces changed in another window.{" "}
          <button className={action} onClick={() => setDraft(null)}>
            Reload
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <button
          className={action}
          onClick={() =>
            change([
              ...value.spaces,
              {
                id: crypto.randomUUID(),
                name: "",
                icon: "Layers",
                projectIds: [],
              },
            ])
          }
        >
          Add space
        </button>
        <button
          className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground disabled:opacity-40"
          disabled={!draft || !!removing || conflict || errors.some(Boolean)}
          onClick={submit}
        >
          {failed ? "Retry" : "Save spaces"}
        </button>
      </div>
    </fieldset>
  );
}
