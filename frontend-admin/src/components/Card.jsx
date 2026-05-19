export const Card = ({ children, title, className }) => {
  return (
    <div className={`relative bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-6 border-4 border-cny-gold/30 ${className}`}>
      {title && (
        <h3 className="text-xl font-bold text-cny-red mb-4 text-center border-b-2 border-cny-red/10 pb-2">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};
