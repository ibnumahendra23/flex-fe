import "./style.css"
import AsyncSelect, { AsyncProps } from "react-select/async";
import { GroupBase, SingleValue, MultiValue, OptionsOrGroups, PropsValue } from 'react-select';
import { Path } from "react-hook-form";
import { Label } from '../label';
import { ActionMeta } from "react-select";
import { selectStyles } from "./style";
import {
    Control,
    Controller,
    FieldErrors,
    FieldValues,
    RegisterOptions,
} from "react-hook-form";
import { useEffect, useRef } from "react";

export interface Option {
    readonly label: string;
    readonly value: string;
}

interface SelectSearchAsyncProps<T extends FieldValues> extends Omit<AsyncProps<Option, boolean, GroupBase<Option>>, 'name' | 'value' | 'onChange'> {
    id?: string;
    label?: string;
    rules?: {
        name: Path<T>;
        control: Control<T>;
        options?: RegisterOptions<T>;
        errors: FieldErrors<T>;
    };
    isLoading?: boolean;
    isDisabled?: boolean;
    onChange?: (newValue: SingleValue<Option> | MultiValue<Option>, actionMeta: ActionMeta<Option>) => void;
    debounceTime?: number;
    value?: PropsValue<Option>
    defaultValue?: PropsValue<Option> | null;
}

const SelectSearchAsync = <T extends FieldValues>({
    id,
    label,
    rules,
    isLoading = false,
    isDisabled = false,
    onChange,
    loadOptions,
    debounceTime = 500,
    value,
    defaultValue,
    ...props
}: SelectSearchAsyncProps<T>) => {
    const originalLoadOptions = useRef(loadOptions);
    const timeoutRef = useRef<NodeJS.Timeout>();

    useEffect(() => {
        originalLoadOptions.current = loadOptions;
    }, [loadOptions]);

    const debouncedLoadOptions = (
        inputValue: string,
        callback: (options: OptionsOrGroups<Option, GroupBase<Option>>) => void
    ) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(async () => {
            try {
                if (originalLoadOptions.current) {
                    const result = await originalLoadOptions.current(inputValue, callback);
                    if (Array.isArray(result)) {
                        callback(result as Option[]);
                    } else if (result && typeof result === "object" && "options" in result) {
                        const optionsOrGroups = result as unknown as { options: Option[] }[];
                        const options: Option[] = optionsOrGroups.flatMap(group =>
                            Array.isArray(group.options) ? group.options : []
                        );
                        callback(options);
                    } else {
                        callback([]);
                    }
                }

            } catch (error) {
                console.error("Failed to load options", error);
                callback([]);
            }

        }, debounceTime);
    };


    return (
        <div className='relative space-y-1'>
            {label && (
                <Label htmlFor={id} className="text-right">
                    {label}
                </Label>
            )}
            {rules?.control ? (
                <Controller
                    control={rules.control}
                    name={rules.name}
                    rules={rules.options}
                    render={({ field }) => (
                        <AsyncSelect
                            isClearable
                            isDisabled={isDisabled}
                            isLoading={isLoading}
                            value={field.value}
                            className='text-sm'
                            styles={selectStyles}
                            onChange={(newValue, actionMeta) => {
                                field.onChange(newValue);
                                if (onChange) {
                                    onChange(newValue as Option | null, actionMeta as ActionMeta<Option>);
                                }
                            }}
                            loadOptions={debouncedLoadOptions}
                            {...props}
                        />
                    )}
                />
            ) : (
                <AsyncSelect
                    id={id}
                    isClearable
                    isDisabled={isDisabled}
                    isLoading={isLoading}
                    className='text-sm'
                    styles={selectStyles}
                    onChange={onChange}
                    loadOptions={debouncedLoadOptions}
                    value={value}
                    defaultValue={defaultValue ?? null}
                    {...props}
                />
            )}
            {rules?.errors?.[rules.name] && (
                <div className="text-red-500 text-sm mt-1">{rules.errors[rules.name]?.message as string}</div>
            )}
        </div>
    )
}

export { SelectSearchAsync };