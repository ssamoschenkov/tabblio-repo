import { useState, useEffect, useRef } from 'react';
import type { SelectOption } from '@/types';
import { getLightColor } from '@/utils/colors';

interface SelectEditorProps {
  value: string;
  options: SelectOption[];
  onValueChange: (value: string) => void;
  stopEditing: () => void;
  multiselect?: boolean;
}

export const SelectEditor: React.FC<SelectEditorProps> = ({
  value,
  options,
  onValueChange,
  stopEditing,
  multiselect = false,
}) => {
  const [selectedValues, setSelectedValues] = useState<string[]>(
    multiselect ? (Array.isArray(value) ? value : value ? [value] : []) : []
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        stopEditing();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [stopEditing]);

  const handleSelect = (optionValue: string) => {
    if (multiselect) {
      const newValues = selectedValues.includes(optionValue)
        ? selectedValues.filter((v) => v !== optionValue)
        : [...selectedValues, optionValue];
      setSelectedValues(newValues);
      onValueChange(newValues as any);
    } else {
      onValueChange(optionValue);
      stopEditing();
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        top: '100%',
        left: 0,
        zIndex: 1000,
        backgroundColor: 'white',
        border: '1px solid #ccc',
        borderRadius: '4px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        minWidth: '200px',
        maxHeight: '300px',
        overflowY: 'auto',
      }}
    >
      {options.map((option) => {
        const isSelected = multiselect
          ? selectedValues.includes(option.id)
          : value === option.id;

        return (
          <div
            key={option.id}
            onClick={() => handleSelect(option.id)}
            style={{
              padding: '8px 12px',
              cursor: 'pointer',
              backgroundColor: isSelected ? '#f0f0f0' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              if (!isSelected) {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSelected) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            {multiselect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => {}}
                style={{ marginRight: '4px' }}
              />
            )}
            <span
              style={{
                display: 'inline-block',
                padding: '4px 8px',
                borderRadius: '4px',
                backgroundColor: getLightColor(option.color),
                color: option.color,
                fontWeight: 500,
                fontSize: '0.9em',
                border: `1px solid ${option.color}40`,
              }}
            >
              {option.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// Renderer component for displaying selected values
export const SelectRenderer: React.FC<{
  value: string | string[];
  options: SelectOption[];
  multiselect?: boolean;
}> = ({ value, options, multiselect = false }) => {
  const values = multiselect ? (Array.isArray(value) ? value : []) : [value];
  const selectedOptions = options.filter((opt) => values.includes(opt.id));

  if (selectedOptions.length === 0) return null;

  return (
    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', padding: '4px' }}>
      {selectedOptions.map((option) => (
        <span
          key={option.id}
          style={{
            display: 'inline-block',
            padding: '2px 8px',
            borderRadius: '4px',
            backgroundColor: getLightColor(option.color),
            color: option.color,
            fontWeight: 500,
            fontSize: '0.85em',
            border: `1px solid ${option.color}40`,
          }}
        >
          {option.label}
        </span>
      ))}
    </div>
  );
};
