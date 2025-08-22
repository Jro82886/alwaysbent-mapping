// Vessel type color mapping for GFW vessels
export const getVesselTypeColor = (vesselType: string): string => {
  const type = vesselType?.toLowerCase() || 'unknown';
  
  const colorMap: { [key: string]: string } = {
    // Fishing vessels - blues/teals
    'fishing': '#0ea5e9',
    'trawler': '#0891b2',
    'longliner': '#0d9488',
    'purse_seiner': '#06b6d4',
    'gillnetter': '#0284c7',
    
    // Commercial vessels - greens
    'cargo': '#16a34a',
    'tanker': '#15803d',
    'container': '#166534',
    'bulk_carrier': '#22c55e',
    
    // Passenger vessels - purples
    'passenger': '#9333ea',
    'cruise': '#7c3aed',
    'ferry': '#8b5cf6',
    
    // Research/Government - oranges
    'research': '#ea580c',
    'military': '#dc2626',
    'patrol': '#f97316',
    'survey': '#fb923c',
    
    // Other - grays/yellows
    'pleasure_craft': '#eab308',
    'sailing': '#facc15',
    'tug': '#6b7280',
    'pilot': '#4b5563',
    'unknown': '#9ca3af'
  };
  
  return colorMap[type] || colorMap['unknown'];
};

export const getVesselTypeIcon = (vesselType: string): string => {
  const type = vesselType?.toLowerCase() || 'unknown';
  
  const iconMap: { [key: string]: string } = {
    'fishing': '🎣',
    'trawler': '🐟',
    'cargo': '📦',
    'tanker': '⛽',
    'passenger': '🚢',
    'research': '🔬',
    'military': '⚓',
    'unknown': '🚤'
  };
  
  return iconMap[type] || iconMap['unknown'];
};