import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  const [isAtListBottom, setIsAtListBottom] = useState(false);
  const filterAreaRef = useRef<HTMLDivElement>(null);
  const typeListRef = useRef<HTMLDivElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const savedScrollTopRef = useRef<number>(0);
  const shouldRestoreScrollRef = useRef<boolean>(false);

  const captureScrollPosition = () => {
    if (scrollBodyRef.current) {
      savedScrollTopRef.current = scrollBodyRef.current.scrollTop;
      shouldRestoreScrollRef.current = true;
    }
  };



    //  
    const scrollToCurrentMonthRef = useRef<HTMLDivElement | null>(null);

    const handleScrollToCurrent = () => {
      const container = scrollBodyRef.current;
      const target = scrollToCurrentMonthRef.current;
      if (!container || !target) return;

      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();

      // Scroll the nested .yv-scroll-body so the current month card is centered
      const targetTop =
        container.scrollTop +
        (targetRect.top - containerRect.top) -
        container.clientHeight / 2 +
        targetRect.height / 2;

      container.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth',
      });

      // Keep savedScrollTopRef in sync so the restore effect doesn't fight it
      savedScrollTopRef.current = Math.max(0, targetTop);
    };




  // Fetch immediately whenever APPLIED filters change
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

  // Restore calendar scroll position after stats re-render (e.g. staying on December)
  useLayoutEffect(() => {
    if (!shouldRestoreScrollRef.current) return;
    const el = scrollBodyRef.current;
    if (!el) return;

    el.scrollTop = savedScrollTopRef.current;
    const raf = requestAnimationFrame(() => {
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = savedScrollTopRef.current;
      }
      shouldRestoreScrollRef.current = false;
    });
    return () => cancelAnimationFrame(raf);
  }, [stats, isLoading]);

  const updateListScrollState = () => {
    const el = typeListRef.current;
    if (!el) return;
    const hasOverflow = el.scrollHeight > el.clientHeight + 2;
    const atBottom = !hasOverflow || el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
    setIsAtListBottom(atBottom);
  };

  useEffect(() => {
    if (!isPanelOpen) return;
    const raf = requestAnimationFrame(updateListScrollState);
    return () => cancelAnimationFrame(raf);
  }, [isPanelOpen, taskTypes.length]);

  // Outside click -> close accordion (filters are already applied live)
  useEffect(() => {
    if (!isPanelOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterAreaRef.current && !filterAreaRef.current.contains(e.target as Node)) {
        setIsPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isPanelOpen]);

  const allTaskTypes = appliedFilters.allTaskTypes;
  const selectedIds = appliedFilters.taskTypeIds;
  const selectedCount = allTaskTypes ? taskTypes.length : selectedIds.length;

  const summaryParts: string[] = [];
  summaryParts.push(
    appliedFilters.includeZeroDifficulty ? '0-difficulty included' : '0-difficulty excluded'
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

  const applyFilters = (next: StatsFiltersShape) => {
    captureScrollPosition();
    dispatch(setStatsFilters(next));
  };

  const toggleTaskType = (id: string) => {
    if (allTaskTypes) {
      applyFilters({
        ...appliedFilters,
        allTaskTypes: false,
        taskTypeIds: [id],
      });
      return;
    }

    const exists = selectedIds.includes(id);
    const nextIds = exists
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];

    applyFilters({
      ...appliedFilters,
      allTaskTypes: false,
      taskTypeIds: nextIds,
    });
  };

  const handleAllTaskTypes = (checked: boolean) => {
    if (checked) {
      applyFilters({
        ...appliedFilters,
        allTaskTypes: true,
        taskTypeIds: [],
      });
    } else {
      applyFilters({
        ...appliedFilters,
        allTaskTypes: false,
        taskTypeIds: [],
      });
    }
  };

  const handleClearFilters = () => {
    applyFilters({
      includeZeroDifficulty: true,
      allTaskTypes: true,
      taskTypeIds: [],
    });
  };

  const handleClearImmediate = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleClearFilters();
  };

  const monthStats = (stats as MonthStatItem[]) || [];
  const hasExistingData = monthStats.length > 0;

  return (
    <div className="yv-wrapper">
      <div className="yv-filter-area" ref={filterAreaRef}>
        <div
          className="yv-filter-bar"
          onClick={() => setIsPanelOpen((prev) => !prev)}
        >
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

        <div
          className={`yv-filter-collapse ${isPanelOpen ? 'is-open' : ''}`}
          aria-hidden={!isPanelOpen}
        >
          <div className="yv-filter-collapse-inner">
            <div className="yv-filter-panel" onClick={(e) => e.stopPropagation()}>
              <div className="yv-filter-options-col">
                <div className="yv-filter-options-header">
                  <span className="yv-filter-section-title">Difficulty</span>
                </div>
                <div className="yv-filter-options-body">
                  <label className="yv-filter-checkbox">
                    <input
                      type="checkbox"
                      checked={appliedFilters.includeZeroDifficulty}
                      onChange={(e) =>
                        applyFilters({
                          ...appliedFilters,
                          includeZeroDifficulty: e.target.checked,
                        })
                      }
                    />
                    Include 0-difficulty tasks
                  </label>
                </div>
              </div>

              <div className="yv-filter-types-box">
                <div className="yv-filter-types-header">
                  <div className="yv-filter-types-title-group">
                    <span className="yv-filter-section-title">Task Types</span>
                    <span className="yv-filter-count-pill">
                      {selectedCount}/{taskTypes.length}
                    </span>
                  </div>
                  <label className="yv-filter-checkbox">
                    <input
                      type="checkbox"
                      checked={allTaskTypes}
                      onChange={(e) => handleAllTaskTypes(e.target.checked)}
                    />
                    All Task Types
                  </label>
                </div>

                <div className="yv-filter-type-viewport">
                  <div
                    ref={typeListRef}
                    onScroll={updateListScrollState}
                    className="yv-filter-type-list"
                    role="listbox"
                    aria-multiselectable="true"
                    aria-label="Task Types"
                  >
                    {taskTypes.map((t) => {
                      const isChecked = allTaskTypes || selectedIds.includes(t.id);
                      return (
                        <label
                          key={t.id}
                          role="option"
                          aria-selected={isChecked}
                          className="yv-filter-checkbox yv-filter-type-option"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleTaskType(t.id)}
                          />
                          <span
                            className="yv-filter-type-dot"
                            style={{ backgroundColor: t.color || '#ccc' }}
                          />
                          <span className="yv-filter-type-name">{t.name}</span>
                        </label>
                      );
                    })}
                  </div>
                  {!isAtListBottom && (
                    <div className="yv-filter-scroll-fade" aria-hidden="true" />
                  )}
                </div>
              </div>

              <div className="yv-filter-panel-actions">
                <button type="button" onClick={handleClearFilters} className="yv-filter-clear-btn">
                  Clear Filters
                </button>
                <button
                  type="button"
                  onClick={() => setIsPanelOpen(false)}
                  className="yv-filter-clear-btn"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={scrollBodyRef}
        className="yv-scroll-body"
        onScroll={() => {
          if (scrollBodyRef.current && !shouldRestoreScrollRef.current) {
            savedScrollTopRef.current = scrollBodyRef.current.scrollTop;
          }
        }}
      >


         {/* FAB as sibling of scroll body — fixed to viewport */}
      <button
        type="button"
        className="yv-scroll-fab"
        aria-label="Scroll to current month"
        onClick={handleScrollToCurrent}
      >
        ↓
      </button>


        {isLoading && !hasExistingData ? (
          <div className="yv-loading">Loading Year Statistics...</div>
        ) : (
          <div className={`yv-grid ${isLoading ? 'is-refreshing' : ''}`}>
            {monthStats.map((month) => {
              const isCurrentMonth =
                currentYear === new Date().getFullYear() &&
                month.month_number === new Date().getMonth() + 1;

              return (
                <div
                  key={month.month_number}
                  ref={isCurrentMonth ? scrollToCurrentMonthRef : undefined}
                >
                  <CalendarYearCell
                    month={month}
                    currentYear={currentYear}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

       

      {isLoading && hasExistingData && (
        <div className="yv-refreshing">Updating...</div>
      )}
    </div>
  );
};

export default CalendarYearView;