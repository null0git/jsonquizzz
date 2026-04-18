import { useEffect, useRef, useState, Suspense } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/ThemeContext';

interface GraphConfig {
  functions: string[];
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  showGrid?: boolean;
  showAxes?: boolean;
}

interface GraphRendererProps {
  config: GraphConfig;
  className?: string;
  height?: number;
}

// Color palette that works in both themes
const PLOT_COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

function InnerGraph({ config, height = 320 }: { config: GraphConfig; height?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const { isDark } = useTheme();

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    (async () => {
      try {
        const mod = await import('function-plot');
        if (cancelled || !containerRef.current) return;

        const functionPlot = (mod as { default: (...args: unknown[]) => unknown }).default;

        // Clear previous
        containerRef.current.innerHTML = '';

        const width = containerRef.current.clientWidth || 600;

        const data = (config.functions || []).map((fn, i) => ({
          fn: String(fn).trim(),
          color: PLOT_COLORS[i % PLOT_COLORS.length],
          graphType: 'polyline' as const,
        }));

        if (data.length === 0) {
          setError('No functions provided');
          return;
        }

        functionPlot({
          target: containerRef.current,
          width,
          height,
          grid: config.showGrid !== false,
          xAxis: {
            domain: [config.xMin ?? -10, config.xMax ?? 10],
            label: config.showAxes !== false ? 'x' : undefined,
          },
          yAxis: {
            domain: [config.yMin ?? -10, config.yMax ?? 10],
            label: config.showAxes !== false ? 'y' : undefined,
          },
          data,
        });

        // Theme-aware styling for axis text & grid
        const svg = containerRef.current.querySelector('svg');
        if (svg) {
          svg.querySelectorAll('text').forEach((t) => {
            (t as SVGTextElement).style.fill = isDark ? '#e5e7eb' : '#374151';
          });
          svg.querySelectorAll('.tick line, .domain').forEach((el) => {
            (el as SVGElement).style.stroke = isDark ? '#4b5563' : '#9ca3af';
          });
          svg.querySelectorAll('.origin path, .x.axis path, .y.axis path').forEach((el) => {
            (el as SVGElement).style.stroke = isDark ? '#6b7280' : '#6b7280';
          });
        }

        setError(null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to render graph';
        setError(msg);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [config, height, isDark, resetKey]);

  // Re-render on container resize
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => {
      // Trigger re-render via setState noop
      setError((e) => e);
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  if (error) {
    return (
      <div className="p-4 border border-destructive/30 bg-destructive/5 rounded-lg flex items-start gap-2 text-sm">
        <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-destructive">Could not render graph</p>
          <p className="text-muted-foreground text-xs mt-1 break-all">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        className="w-full overflow-hidden rounded-lg border bg-card"
        style={{ minHeight: height }}
      />
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => setResetKey((k) => k + 1)}
        className="absolute top-2 right-2 h-7 px-2 text-xs shadow-sm bg-background/80 backdrop-blur hover:bg-background"
        aria-label="Reset graph zoom"
      >
        <RotateCcw className="h-3 w-3 mr-1" />
        Reset zoom
      </Button>
    </div>
  );
}

export function GraphRenderer(props: GraphRendererProps) {
  return (
    <Suspense
      fallback={
        <div
          className="w-full rounded-lg border bg-muted/30 animate-pulse"
          style={{ height: props.height ?? 320 }}
        />
      }
    >
      <InnerGraph config={props.config} height={props.height} />
    </Suspense>
  );
}
