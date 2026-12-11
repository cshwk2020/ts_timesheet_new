import React, { useState } from 'react';
import { PRESET_COLORS } from '../constants/colors';
import './ColorPicker.css';

interface Props {
  selectedColor: string;
  onChange: (color: string) => void;
}

export const ColorPicker: React.FC<Props> = ({ selectedColor, onChange }) => {
  // Load recently used colors from localStorage
  const [recentColors, setRecentColors] = useState<string[]>(() => {
    const saved = localStorage.getItem('recent_colors');
    return saved ? JSON.parse(saved) : [];
  });

  const handleColorSelect = (color: string) => {
    onChange(color);
    
    // Add to recent colors (max 5, no duplicates)
    const updated = [color, ...recentColors.filter(c => c !== color)].slice(0, 5);
    setRecentColors(updated);
    localStorage.setItem('recent_colors', JSON.stringify(updated));
  };

  return (
    <div className="color-picker-section">
      <div className="color-picker-label">Select Color</div>
      
      {/* Preset Grid */}
      <div className="color-grid">
        {PRESET_COLORS.map(color => (
          <button
            key={color}
            type="button"
            className={`color-swatch ${selectedColor === color ? 'selected' : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => handleColorSelect(color)}
            title={color}
          />
        ))}
      </div>

      {/* Recently Used Grid */}
      {recentColors.length > 0 && (
        <>
          <div className="color-picker-sublabel">Recently Used</div>
          <div className="color-recent-grid">
            {recentColors.map(color => (
              <button
                key={`recent-${color}`}
                type="button"
                className={`color-swatch ${selectedColor === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => handleColorSelect(color)}
              />
            ))}
          </div>
        </>
      )}

      {/* Hex Input & Custom Picker */}
      <div className="color-advanced-row">
        <input 
          type="text"
          className="hex-input"
          value={selectedColor}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val);
            // If it's a valid hex, save it to recent
            if (/^#[0-9A-F]{6}$/i.test(val)) {
               // Don't add to recent on every keystroke, only when they finish
               // We can add a blur event or a separate "Save Custom" button if needed.
               // For now, we will add it when they pick from the native picker.
            }
          }}
          placeholder="#000000"
          maxLength={7}
        />
        <div className="native-picker-wrapper" title="Custom Color">
          <input 
            type="color" 
            value={selectedColor} 
            onChange={(e) => handleColorSelect(e.target.value)} 
          />
        </div>
      </div>
    </div>
  );
};