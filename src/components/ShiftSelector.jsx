import React, { useState, useRef, useEffect } from 'react';

const ShiftSelector = ({ selectedShift, shifts, onSelect }) => {
  const [showOptions, setShowOptions] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);
  
  // Find the selected shift object
  const getSelectedShiftObj = () => {
    if (!selectedShift) return null;
    
    // First check in predefined shifts
    const foundShift = shifts.find(s => s.id === selectedShift);
    
    // If not found, check for special shifts
    if (!foundShift) {
      if (selectedShift === 'V') {
        return { 
          id: 'V', 
          name: 'Vacaciones', 
          backgroundColor: '#fde68a', 
          textColor: '#000000' 
        };
      } else if (selectedShift === 'L') {
        return { 
          id: 'L', 
          name: 'Libre', 
          backgroundColor: '#bfdbfe', 
          textColor: '#000000' 
        };
      }
    }
    
    return foundShift;
  };
  
  const selectedShiftObj = getSelectedShiftObj();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target) && 
          !event.target.closest('.shift-options')) {
        setShowOptions(false);
      }
    };

    if (showOptions) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showOptions]);
  
  // Calculate position when showing options
  const calculateDropdownPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      // Check if there is more space below or above
      if (spaceBelow >= 150 || spaceBelow > spaceAbove) {
        // Position below
        setDropdownPosition({
          top: rect.bottom + window.scrollY,
          left: rect.left + window.scrollX
        });
      } else {
        // Position above
        setDropdownPosition({
          top: rect.top + window.scrollY - 150,
          left: rect.left + window.scrollX
        });
      }
    }
  };

  // Handle click to show options
  const handleShowOptions = () => {
    if (!showOptions) {
      calculateDropdownPosition();
    }
    setShowOptions(!showOptions);
  };
  
  return (
    <div className="relative w-full h-full">
      <button
        ref={buttonRef}
        onClick={handleShowOptions}
        className="w-full h-full py-2 px-1"
        style={selectedShiftObj ? {
          backgroundColor: selectedShiftObj.backgroundColor || '#e5e7eb',
          color: selectedShiftObj.textColor || '#000000'
        } : {}}
      >
        {selectedShiftObj ? selectedShiftObj.id : '-'}
      </button>
      
      {showOptions && (
        <div 
          className="fixed z-50 bg-white shadow-lg rounded-md w-32 max-h-48 overflow-y-auto shift-options" 
          style={{ 
            top: `${dropdownPosition.top}px`, 
            left: `${dropdownPosition.left}px` 
          }}>
          <div 
            className="p-2 hover:bg-gray-100 cursor-pointer text-left"
            onClick={() => {
              onSelect(null);
              setShowOptions(false);
            }}
          >
            <span className="font-medium">- Sin Turno -</span>
          </div>
          
          {/* Special options */}
          <div 
            className="p-2 hover:bg-gray-100 cursor-pointer text-left"
            style={{ backgroundColor: '#fde68a' }}
            onClick={() => {
              onSelect('V');
              setShowOptions(false);
            }}
          >
            <span className="font-medium">V - Vacaciones</span>
          </div>
          
          <div 
            className="p-2 hover:bg-gray-100 cursor-pointer text-left"
            style={{ backgroundColor: '#bfdbfe' }}
            onClick={() => {
              onSelect('L');
              setShowOptions(false);
            }}
          >
            <span className="font-medium">L - Libre</span>
          </div>
          
          {/* Regular shifts */}
          {shifts.map(shift => (
            <div 
              key={shift.id}
              className="p-2 hover:bg-gray-100 cursor-pointer text-left"
              style={{ 
                backgroundColor: shift.backgroundColor || '#e5e7eb',
                color: shift.textColor || '#000000'
              }}
              onClick={() => {
                onSelect(shift.id);
                setShowOptions(false);
              }}
            >
              <span className="font-medium">{shift.id}</span>
            </div>
          ))}
        </div>
      )}
      
      {/* Overlay to close the dropdown when clicking outside */}
      {showOptions && (
        <div 
          className="fixed inset-0 z-10" 
          onClick={() => setShowOptions(false)}
        />
      )}
    </div>
  );
};

export default ShiftSelector;