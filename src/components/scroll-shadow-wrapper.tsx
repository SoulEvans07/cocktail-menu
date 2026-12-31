import {
  cloneElement,
  useCallback,
  useEffect,
  useState,
  type MutableRefObject,
  type ReactElement,
  type Ref,
} from 'react';
import { cn } from '~/utils/cn';

type Axis = 'horizontal' | 'vertical';
type ScrollShadowWrapperProps = {
  children: ReactElement<{ ref?: Ref<HTMLDivElement> }>;
  axis?: Axis;
  className?: string;
};

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) {
    const mutableRef = ref as MutableRefObject<T | null>;
    mutableRef.current = value;
  }
}

// Fades the edges of a scrolling child that has more to show in that direction. The child does the scrolling, so it
// keeps its own overflow and layout.
export function ScrollShadowWrapper(props: ScrollShadowWrapperProps) {
  const { children, axis = 'horizontal', className } = props;
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [overflow, setOverflow] = useState({ start: false, end: false });
  const isHorizontal = axis === 'horizontal';

  const updateOverflow = useCallback(() => {
    if (!container) return;

    const scrollPosition = isHorizontal ? container.scrollLeft : container.scrollTop;
    const scrollSize = isHorizontal ? container.scrollWidth : container.scrollHeight;
    const clientSize = isHorizontal ? container.clientWidth : container.clientHeight;

    // A pixel of slack, since fractional widths can leave the end a fraction short of the size
    const next = { start: scrollPosition > 0, end: scrollPosition + clientSize < scrollSize - 1 };
    setOverflow(prev => (prev.start === next.start && prev.end === next.end ? prev : next));
  }, [isHorizontal, container]);

  useEffect(() => {
    if (!container) return;

    // The overflow changes with the container's size and with what's inside it, such as a count that grows
    const resizeObserver = new ResizeObserver(updateOverflow);
    const observeChildren = () => Array.from(container.children).forEach(child => resizeObserver.observe(child));
    resizeObserver.observe(container);
    observeChildren();

    const mutationObserver = new MutationObserver(() => {
      observeChildren();
      updateOverflow();
    });
    mutationObserver.observe(container, { childList: true, subtree: true, characterData: true });

    container.addEventListener('scroll', updateOverflow, { passive: true });
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      container.removeEventListener('scroll', updateOverflow);
    };
  }, [container, updateOverflow]);

  const child = cloneElement(children, {
    // Hands the element on to the child's own ref as well, which cloning would otherwise replace
    ref: (node: HTMLDivElement | null) => {
      setContainer(node);
      assignRef(children.props.ref, node);
    },
  });

  return (
    <div className={cn('relative min-w-0', className)}>
      {child}
      <Shadow
        axis={axis}
        hidden={!overflow.start}
        className={isHorizontal ? 'left-0 bg-gradient-to-l' : 'top-0 bg-gradient-to-t'}
      />
      <Shadow
        axis={axis}
        hidden={!overflow.end}
        className={isHorizontal ? 'right-0 bg-gradient-to-r' : 'bottom-0 bg-gradient-to-b'}
      />
    </div>
  );
}

type ShadowProps = { axis: Axis; className?: string; hidden?: boolean };
function Shadow(props: ShadowProps) {
  const { axis, className, hidden } = props;

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute from-transparent to-indigo-600 transition-opacity duration-150',
        axis === 'horizontal' ? 'inset-y-0 w-8' : 'inset-x-0 h-8',
        { 'opacity-0': hidden },
        className
      )}
    />
  );
}
