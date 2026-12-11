import { SvgPathCoordinator } from "@components/kit";
import { useAppSelector } from "@hooks/store";
import { CoordinatorPath } from "@hooks/svg/useSvgCoordinator";
//import { isEmptyObject } from "@services/utils/objects-utils";
import { ID } from "@store/interfaces/store";
import { selectOnExpandAction } from "@store/slices/action/action.selectors";
import { Context } from "@store/slices/table/interfaces/table";
import {
  useMemo,
  FC,
  HTMLAttributes,
  MutableRefObject,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

interface SvgContainerProps extends HTMLAttributes<SVGSVGElement> {
  columns: any[];
  columnRefs: MutableRefObject<Record<string, HTMLElement>>;
  headerExpanded: boolean;
  onPathMouseEnter?: (path: any) => void;
  onPathMouseLeave?: () => void;
  showRelationTooltips?: boolean;
}

interface SvgContainerState {
  showContent: boolean;
  paths: Record<string, CoordinatorPath[]>;
}

const DEFAULT_STATE = {
  showContent: false,
  paths: {},
};

const getLink = (context: Record<ID, Context>, id: string) => {
  const [prefix, resourceId] = id.split(":");
  if (context[prefix] !== undefined) {
    return `${context[prefix].uri}${resourceId}`;
  }
  return "";
};

const SvgContainer: FC<SvgContainerProps> = ({
  columns,
  columnRefs,
  headerExpanded,
  onPathMouseEnter,
  onPathMouseLeave,
  showRelationTooltips = true,
  ...props
}) => {
  const [state, setState] = useState<SvgContainerState>(DEFAULT_STATE);
  const action = useAppSelector(selectOnExpandAction);
  const containerRef = useRef<SVGSVGElement>(null);
  const [scrollLeft, setScrollLeft] = useState(0);
  //const lastScrollPositionRef = useRef(0);
  const [hoveredPath, setHoveredPath] = useState<any>(null);
  const getScrollContainer = (el: HTMLElement | SVGSVGElement | null) =>
    (document.getElementById("main-table-container") as HTMLElement | null);

  // Listen for scroll events on table container
  useEffect(() => {
    if (!headerExpanded || !state.showContent) return;

    const tableContainer = getScrollContainer(containerRef.current);
    if (!tableContainer) return;

    let rafId: number | null = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        setScrollLeft(tableContainer.scrollLeft);
      });
    };

    // Set initial scroll position
    setScrollLeft(tableContainer.scrollLeft);
    tableContainer.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      tableContainer.removeEventListener("scroll", handleScroll);
    };
  }, [headerExpanded, state.showContent]);

  useEffect(() => {
    if (columns && columnRefs && columnRefs.current) {
      const paths = columns.reduce((acc, column) => {
        const id = column.header;
        const { metadata, context } = column.data;
        const { property } = metadata[0] || [];

        if (property && property.length > 0) {
          const groupPaths = property
            .map((prop: any) => {
              // Only create paths if both start and end elements exist
              if (columnRefs.current[id] && columnRefs.current[prop.obj]) {
                return {
                  id: prop.id,
                  startElementLabel: id,
                  endElementLabel: prop.obj,
                  startElement: columnRefs.current[id],
                  endElement: columnRefs.current[prop.obj],
                  label: prop.name,
                  link: getLink(context, prop.id),
                };
              }
              return null;
            })
            .filter(Boolean); // Remove null entries

          if (groupPaths.length > 0) {
            acc[id] = groupPaths;
          }
        }
        return acc;
      }, {});
      setState((old) => ({ ...old, paths }));
    }
  }, [columns, columnRefs, scrollLeft]); // Re-run when scroll position changes

  // Show SVG paths after layout settles without overriding scrollLeft
  useEffect(() => {
    if (!headerExpanded) {
      setState((old) => ({ ...old, showContent: false }));
      setScrollLeft(0);
      return;
    }

    let rafId: number | null = null;
    const timerId = window.setTimeout(() => {
      rafId = requestAnimationFrame(() => {
        const tableContainer = getScrollContainer(containerRef.current);
        if (tableContainer) {
          setScrollLeft(tableContainer.scrollLeft);
        }
        setState((old) => ({ ...old, showContent: true }));
      });
    }, 300);

    return () => {
      window.clearTimeout(timerId);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [headerExpanded]);

  const shouldRedraw = useCallback(() => {
    if (
      action.startsWith("table/updateSelectedCellExpanded") ||
      scrollLeft > 0
    ) {
      return true;
    }
    return false;
  }, [action, scrollLeft]);

  const paths = useMemo(() => state.paths, [state.paths]);

  // Enhanced hover handlers
  const handlePathMouseEnter = useCallback(
    (pathData: any) => {
      setHoveredPath(pathData);
      if (onPathMouseEnter) {
        const enhancedData = {
          ...pathData,
          relationName: pathData.label,
          fromColumn: pathData.startElementLabel,
          toColumn: pathData.endElementLabel,
        };
        onPathMouseEnter(enhancedData);
      }
    },
    [onPathMouseEnter],
  );

  const handlePathMouseLeave = useCallback(() => {
    setHoveredPath(null);
    if (onPathMouseLeave) {
      onPathMouseLeave();
    }
  }, [onPathMouseLeave]);

  return (
    <>
      {state.showContent && (
        <SvgPathCoordinator
          ref={containerRef}
          paths={paths}
          shouldRedraw={shouldRedraw}
          onPathMouseEnter={handlePathMouseEnter}
          onPathMouseLeave={handlePathMouseLeave}
          showRelationTooltips={showRelationTooltips}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            left: 0,
            top: 0,
            zIndex: 5,
            overflow: "visible",
          }}
          {...props}
        />
      )}
    </>
  );
};

export default SvgContainer;
