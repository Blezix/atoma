import { useState, type KeyboardEvent, type ReactNode } from 'react';
import Checkbox from '@mui/material/Checkbox';
import { Reorder, useDragControls, useReducedMotion } from 'framer-motion';
import { Columns3, GripVertical, RotateCcw, Search as SearchIcon } from 'lucide-react';
import { IconButton } from '../IconButton';
import { Input } from '../Input';
import { resolveColumns } from './columnConfig';
import { Handle, Header, Panel, Row, Scroll, Search } from './ColumnsMenu.styles';
import type { DataTableColumn, DataTableColumnConfig } from './DataTable.types';

const SEARCH_FROM = 8;

type DraggableProps = {
  id: string;
  label: string;
  onMove: (offset: number) => void;
  onDrop: () => void;
  children: ReactNode;
};

function Draggable({ id, label, onMove, onDrop, children }: DraggableProps) {
  const controls = useDragControls();
  const reduced = useReducedMotion();

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    onMove(event.key === 'ArrowUp' ? -1 : 1);
  };

  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      transition={{ duration: reduced ? 0 : 0.18 }}
      style={{ position: 'relative' }}
    >
      <Row>
        {children}
        <Handle
          type="button"
          aria-label={label}
          title={label}
          onPointerDown={(event) => controls.start(event)}
          onKeyDown={handleKeyDown}
        >
          <GripVertical aria-hidden />
        </Handle>
      </Row>
    </Reorder.Item>
  );
}

export type ColumnsMenuProps = {
  columns: readonly DataTableColumn<unknown>[];
  config: Required<DataTableColumnConfig>;
  onChange: (change: DataTableColumnConfig) => void;
  label: string;
  searchLabel: string;
  resetLabel: string;
  moveLabel: string;
};

export function ColumnsMenu({
  columns,
  config,
  onChange,
  label,
  searchLabel,
  resetLabel,
  moveLabel,
}: ColumnsMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState('');
  // The table gets the new order after the drop, not on every step of the drag.
  const [dragged, setDragged] = useState<string[] | null>(null);

  const [first, ...others] = dragged ?? config.order;
  const columnOf = (id: string) => columns.find((column) => column.id === id);

  const move = (id: string, offset: number) => {
    const from = others.indexOf(id);
    const to = from + offset;
    if (to < 0 || to >= others.length) return;
    const order = others.filter((other) => other !== id);
    order.splice(to, 0, id);
    onChange({ order: [first, ...order] });
  };

  const drop = () => {
    if (dragged) onChange({ order: dragged });
    setDragged(null);
  };

  const renderToggle = (id: string) => {
    const column = columnOf(id);
    const locked = id === first || column?.hideable === false;
    const hidden = config.hidden.includes(id);
    return (
      <label data-locked={locked || undefined}>
        <Checkbox
          size="small"
          checked={!hidden}
          disabled={locked}
          onChange={() =>
            onChange({
              hidden: hidden
                ? config.hidden.filter((other) => other !== id)
                : [...config.hidden, id],
            })
          }
        />
        <span>{column?.header}</span>
      </label>
    );
  };

  const query = search.trim().toLowerCase();
  const found = config.order.filter((id) => columnOf(id)?.header.toLowerCase().includes(query));

  return (
    <>
      <IconButton
        icon={<Columns3 />}
        label={label}
        size="small"
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={(event) => {
          setSearch('');
          setAnchor(event.currentTarget);
        }}
      />
      <Panel
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { role: 'dialog', 'aria-label': label } }}
      >
        <Header>
          {label}
          <span>
            {columns.length - config.hidden.length} / {columns.length}
          </span>
          <IconButton
            icon={<RotateCcw />}
            label={resetLabel}
            size="small"
            onClick={() => onChange(resolveColumns(columns, null))}
          />
        </Header>
        {columns.length >= SEARCH_FROM && (
          <Search>
            <Input
              aria-label={searchLabel}
              placeholder={searchLabel}
              size="small"
              start={<SearchIcon />}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Search>
        )}
        <Scroll layoutScroll>
          {query ? (
            found.map((id) => <Row key={id}>{renderToggle(id)}</Row>)
          ) : (
            <>
              <Row>{renderToggle(first)}</Row>
              <Reorder.Group
                axis="y"
                values={others}
                onReorder={(order) => setDragged([first, ...order])}
              >
                {others.map((id) => (
                  <Draggable
                    key={id}
                    id={id}
                    label={`${moveLabel}: ${columnOf(id)?.header}`}
                    onMove={(offset) => move(id, offset)}
                    onDrop={drop}
                  >
                    {renderToggle(id)}
                  </Draggable>
                ))}
              </Reorder.Group>
            </>
          )}
        </Scroll>
      </Panel>
    </>
  );
}
