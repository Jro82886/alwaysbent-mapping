import React from 'react';
import CurrentVectorArrows from './CurrentVectorArrows';

interface CurrentVectorOverlayProps {
  isVisible: boolean;
  selectedDate: string;
}

const CurrentVectorOverlay: React.FC<CurrentVectorOverlayProps> = ({ isVisible, selectedDate }) => {
  return <CurrentVectorArrows isVisible={isVisible} selectedDate={selectedDate} />;
};

export default CurrentVectorOverlay;
