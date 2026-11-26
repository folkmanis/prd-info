import { pattern, SchemaPath, validate, validateStandardSchema } from '@angular/forms/signals';
import { evaluate } from 'simple-math-evaluator';
import { z } from 'zod';
import { IdSchema } from './validator-functions';

export function positiveNumericString(path: SchemaPath<string>) {
  validateStandardSchema(path, z.coerce.number().nonnegative());
}

export function numericString(path: SchemaPath<string>) {
  validateStandardSchema(path, z.coerce.number());
}

export function trimValidator(path: SchemaPath<string>) {
  pattern(path, /^\S(?:.*\S)?$/, { message: `Atstarpes sākumā un beigās nav atļautas` });
}

export function evaluatableString(path: SchemaPath<string>) {
  validate(path, ({ value }) => {
    try {
      evaluate(value());
      return null;
    } catch (error) {
      return {
        kind: 'not_number',
        message: 'Nav skaitlisks rezultāts',
      };
    }
  });
}

export function idValidator(path: SchemaPath<string>) {
  validateStandardSchema(path, IdSchema);
}
