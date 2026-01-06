import React from 'react';

const FileUpload = ({ label, accept, onChange, id }) => {
    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-semibold text-gray-700">
                {label}
            </label>
            <input
                type="file"
                id={id}
                accept={accept}
                onChange={onChange}
                className="block w-full text-sm text-gray-500
          file:mr-4 file:py-2 file:px-4
          file:rounded-full file:border-0
          file:text-sm file:font-semibold
          file:bg-blue-50 file:text-blue-700
          hover:file:bg-blue-100
          cursor-pointer bg-gray-50 rounded-lg border border-gray-200"
            />
        </div>
    );
};

export default FileUpload;
