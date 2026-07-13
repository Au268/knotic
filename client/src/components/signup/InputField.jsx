const InputField = ({ label, id, icon, placeholder, type = "text", required = true, ...props }) => {
    return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-[#c4c5d9] ml-1" htmlFor={id}>
        {label}
      </label>
      <div className="relative group">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#c4c5d9] group-focus-within:text-[#b8c3ff] transition-colors select-none">
          {icon}
        </span>
        <input
          className="w-full h-12 bg-[#26364a]/50 border border-[#434656] rounded-lg pl-12 pr-4 text-base text-[#d3e4fe] outline-none focus:ring-1 focus:ring-[#2e5bff] focus:border-[#2e5bff] focus:shadow-[0_0_10px_rgba(46,91,255,0.3)] transition-all placeholder:text-[#8e90a2]"
          id={id}
          name={id}
          placeholder={placeholder}
          required={required}
          type={type}
          {...props}
        />
      </div>
    </div>
  );

}

export default InputField;  