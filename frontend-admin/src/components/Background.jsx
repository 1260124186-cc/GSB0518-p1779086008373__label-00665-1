export const Background = () => (
  <div className="fixed inset-0 z-[-1] overflow-hidden bg-cny-dark">
    {/* Gradient Overlay */}
    <div className="absolute inset-0 bg-gradient-to-b from-cny-dark via-red-900 to-cny-dark opacity-90"></div>
    
    {/* Decorative Elements (CSS Only Patterns) */}
    <div className="absolute top-0 left-0 w-full h-full opacity-10" 
         style={{ backgroundImage: 'radial-gradient(#FDD169 1px, transparent 1px)', backgroundSize: '30px 30px' }}>
    </div>
    
    {/* Corner Decorations */}
    <div className="absolute top-0 left-0 w-64 h-64 bg-cny-gold rounded-full blur-[100px] opacity-20"></div>
    <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-600 rounded-full blur-[120px] opacity-30"></div>
  </div>
);
