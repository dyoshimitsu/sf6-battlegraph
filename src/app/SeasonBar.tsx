import type { Season, SeasonSelection } from "../domain/statistics/seasons";
import { sortSeasons } from "../domain/statistics/seasons";

function selectionValue(selection: SeasonSelection) {
  return typeof selection === "string" ? selection : `season:${selection.seasonId}`;
}

function parseSelection(value: string): SeasonSelection {
  if (value === "all" || value === "before" || value === "current") return value;
  return { seasonId: value.replace(/^season:/, "") };
}

/** Chooses which season every panel shows, and lets administrators add or remove boundaries. */
export function SeasonBar({
  seasons,
  selection,
  onSelect,
  canEdit,
  busy,
  onCreate,
  onDelete,
  formatDate,
  locale,
}: {
  seasons: Season[];
  selection: SeasonSelection;
  onSelect: (selection: SeasonSelection) => void;
  canEdit: boolean;
  busy: boolean;
  onCreate: () => void;
  onDelete: (season: Season) => void;
  formatDate: (epoch: number) => string;
  locale: "ja" | "en";
}) {
  const ja = locale === "ja";
  if (!seasons.length && !canEdit) return null;
  const sorted = sortSeasons(seasons);
  const latest = sorted.at(-1);
  // "current" and the latest season's own id show the same period; select the id form.
  const value =
    selection === "current" && latest ? `season:${latest.id}` : selectionValue(selection);
  const selectedSeason =
    typeof selection === "string"
      ? selection === "current"
        ? latest
        : undefined
      : sorted.find((season) => season.id === selection.seasonId);
  return (
    <div className="season-bar">
      {sorted.length > 0 && (
        <label className="season-select">
          <span className="season-select-label">{ja ? "表示期間" : "Period"}</span>
          <select value={value} onChange={(event) => onSelect(parseSelection(event.target.value))}>
            {[...sorted].reverse().map((season, reverseIndex) => {
              const next = sorted[sorted.length - reverseIndex];
              return (
                <option key={season.id} value={`season:${season.id}`}>
                  {season.name}（{formatDate(season.startsAtEpoch)}〜
                  {next ? formatDate(next.startsAtEpoch) : ""}）
                </option>
              );
            })}
            <option value="before">
              {ja ? "区切り前" : "Before seasons"}（〜{formatDate(sorted[0].startsAtEpoch)}）
            </option>
            <option value="all">{ja ? "全期間" : "All time"}</option>
          </select>
        </label>
      )}
      {sorted.length > 0 && selection !== "all" && (
        <button type="button" className="season-all" onClick={() => onSelect("all")}>
          {ja ? "全期間を表示" : "Show all time"}
        </button>
      )}
      {sorted.length > 0 && selection === "all" && (
        <button type="button" className="season-all" onClick={() => onSelect("current")}>
          {ja ? "最新シーズンに戻す" : "Back to latest season"}
        </button>
      )}
      {canEdit && (
        <span className="season-admin">
          <button type="button" disabled={busy} onClick={onCreate}>
            {ja ? "ここから新シーズン" : "Start a new season"}
          </button>
          {selectedSeason && (
            <button
              type="button"
              className="season-delete"
              disabled={busy}
              onClick={() => onDelete(selectedSeason)}
            >
              {ja ? `「${selectedSeason.name}」の区切りを削除` : `Remove "${selectedSeason.name}"`}
            </button>
          )}
        </span>
      )}
    </div>
  );
}
