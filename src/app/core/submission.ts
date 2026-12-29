import type { WritableSignal } from '@angular/core';
import type { FieldTree, FormOptions } from '@angular/forms/signals';

type Submission<T> = NonNullable<FormOptions<T>['submission']>;

/**
 * What went wrong while sending a form. With a `field` it shows under that field, which has to change before the form can
 * be sent again. Without one it is about the whole form, which can be sent again as it is. The words for a kind are in the
 * locale files, under `errors`.
 */
export type Problem = { kind: string; field?: FieldTree<unknown> } | undefined;

/** What `form(…, { submission })` needs. The first field with a problem, whoever found it, gets the focus. */
export const submission = <T>(
  formProblem: WritableSignal<string | undefined>,
  action: () => Promise<Problem>,
): Submission<T> => {
  const focusFirst = (form: FieldTree<unknown>) => form().errorSummary()[0]?.fieldTree().focusBoundControl();
  return {
    action: async (form) => {
      formProblem.set(undefined);
      const problem = await action();
      if (!problem?.field) {
        formProblem.set(problem?.kind);
        return undefined;
      }
      // Once the form has taken it in.
      setTimeout(() => focusFirst(form));
      return { kind: problem.kind, fieldTree: problem.field };
    },
    onInvalid: (form) => focusFirst(form),
  };
};
