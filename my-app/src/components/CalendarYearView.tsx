import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../reducers';
import { fetchYearStatsAsync, setStatsFilters } from '../actions/statsThunks';
import { CalendarYearCell, type MonthStatItem } from './CalendarYearCell';
import './CalendarYearView.css';
 
interface StatsFiltersShape {
  includeZeroDifficulty: boolean;
  allTaskTypes: boolean;
  taskTypeIds: string[];
}

export const CalendarYearView: React.FC = () => {
  const dispatch = useDispatch();
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  const currentYear = new Date(currentDateStr).getFullYear();

  const taskTypes = useSelector((state: RootState) => state.tasks.taskTypes);
  const { yearData: stats, isLoading, filters } = useSelector(
    (state: RootState) => state.stats
  );

  const appliedFilters: StatsFiltersShape = {
    includeZeroDifficulty: filters?.includeZeroDifficulty ?? true,
    allTaskTypes: filters?.allTaskTypes ?? true,
    taskTypeIds: filters?.taskTypeIds ?? [],
  };

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<StatsFiltersShape>(appliedFilters);
  const filterAreaRef = useRef<HTMLDivElement>(null);

  // Fetch only when APPLIED filters change
  useEffect(() => {
    dispatch(fetchYearStatsAsync(currentYear, appliedFilters) as any);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    dispatch,
    currentYear,
    appliedFilters.includeZeroDifficulty,
    appliedFilters.allTaskTypes,
    appliedFilters.taskTypeIds.join(','),
  ]);

  // When opening the panel, initialize draft from applied
  useEffect(() => {
    if (isPanelOpen) {
      setDraftFilters(appliedFilters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPanelOpen]);

  const commitAndClose = () => {
    setIsPanelOpen(false);
    // Only dispatch if draft differs from applied
    const same =
      draftFilters.includeZeroDifficulty === appliedFilters.includeZeroDifficulty &&
      draftFilters.allTaskTypes === appliedFilters.allTaskTypes &&
      draftFilters.taskTypeIds.join(',') === appliedFilters.taskTypeIds.join(',');

    if (!same) {
      dispatch(setStatsFilters(draftFilters));
    }
  };

  // Close on outside click → commit draft
  useEffect(() => {
    if (!isPanelOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterAreaRef.current && !filterAreaRef.current.contains(e.target as Node)) {
        commitAndClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPanelOpen, draftFilters, appliedFilters]);

  const allTaskTypes = draftFilters.allTaskTypes;
  const selectedIds = draftFilters.taskTypeIds;

  const summaryParts: string[] = [];
  summaryParts.push(
    appliedFilters.includeZeroDifficulty ? '0-diff included' : '0-diff excluded'
  );
  if (appliedFilters.allTaskTypes) {
    summaryParts.push(`Types: All (${taskTypes.length})`);
  } else if (appliedFilters.taskTypeIds.length === 0) {
    summaryParts.push('Types: None');
  } else {
    const names = taskTypes
      .filter((t) => appliedFilters.taskTypeIds.includes(t.id))
      .map((t) => t.name);
    summaryParts.push(`Types: ${names.join(', ') || 'None'}`);
  }
  const summaryText = summaryParts.join(' · ');

  const isDefaultFilters =
    appliedFilters.includeZeroDifficulty &&
    appliedFilters.allTaskTypes &&
    appliedFilters.taskTypeIds.length === 0;

  const toggleTaskType = (id: string) => {
    if (allTaskTypes) {
      setDraftFilters({
        ...draftFilters,
        allTaskTypes: false,
        taskTypeIds: [id],
      });
      return;
    }

    const exists = selectedIds.includes(id);
    const next = exists
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];

    setDraftFilters({
      ...draftFilters,
      allTaskTypes: false,
      taskTypeIds: next,
    });
  };

  const handleAllTaskTypes = (checked: boolean) => {
    if (checked) {
      setDraftFilters({
        ...draftFilters,
        allTaskTypes: true,
        taskTypeIds: [],
      });
    } else {
      setDraftFilters({
        ...draftFilters,
        allTaskTypes: false,
        taskTypeIds: [],
      });
    }
  };

  const handleClearDraft = () => {
    setDraftFilters({
      includeZeroDifficulty: true,
      allTaskTypes: true,
      taskTypeIds: [],
    });
  };

  const handleClearImmediate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cleared = {
      includeZeroDifficulty: true,
      allTaskTypes: true,
      taskTypeIds: [],
    };
    setDraftFilters(cleared);
    dispatch(setStatsFilters(cleared));
  };

  return (
    <div className="yv-wrapper">
      <div ref={filterAreaRef}>
        <div className="yv-filter-bar" onClick={() => (isPanelOpen ? commitAndClose() : setIsPanelOpen(true))}>
          <div className="yv-filter-summary">
            {!isDefaultFilters && <span className="yv-filter-dot" />}
            <span>Filters: {summaryText}</span>
          </div>
          <div className="yv-filter-actions">
            {!isDefaultFilters && (
              <button
                type="button"
                className="yv-filter-reset"
                onClick={handleClearImmediate}
              >
                Reset
              </button>
            )}
            <span className={`yv-filter-caret ${isPanelOpen ? 'is-open' : ''}`}>▾</span>
          </div>
        </div>

        {isPanelOpen && (
          <div className="yv-filter-panel" onClick={(e) => e.stopPropagation()}>
            <label className="yv-filter-checkbox">
              <input
                type="checkbox"
                checked={draftFilters.includeZeroDifficulty}
                onChange={(e) =>
                  setDraftFilters({
                    ...draftFilters,
                    includeZeroDifficulty: e.target.checked,
                  })
                }
              />
              Include 0-difficulty tasks
            </label>

            <div className="yv-filter-section-title">Task Types</div>

            <label className="yv-filter-checkbox">
              <input
                type="checkbox"
                checked={allTaskTypes}
                onChange={(e) => handleAllTaskTypes(e.target.checked)}
              />
              All Task Types
            </label>

            <div className="yv-filter-type-list">
              {taskTypes.map((t) => {
                const isChecked = allTaskTypes || selectedIds.includes(t.id);
                return (
                  <label key={t.id} className="yv-filter-checkbox">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleTaskType(t.id)}
                    />
                    <span
                      className="yv-filter-type-dot"
                      style={{ backgroundColor: t.color || '#ccc' }}
                    />
                    {t.name}
                  </label>
                );
              })}
            </div>

            <div className="yv-filter-panel-actions">
              <button type="button" onClick={handleClearDraft} className="yv-filter-clear-btn">
                Clear Filters
              </button>
              <button type="button" onClick={commitAndClose} className="yv-filter-clear-btn">
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="yv-loading">Loading Year Statistics...</div>
      ) : (
        <div className="yv-grid">
          {(stats as MonthStatItem[]).map((month) => (
            <CalendarYearCell
              key={month.month_number}
              month={month}
              currentYear={currentYear}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CalendarYearView;