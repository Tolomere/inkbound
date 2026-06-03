/**
 * Replaces placeholders like {protagonist}, {genre}, and {antagonist}
 * in prompt templates or reward content with the actual values for the project.
 */
export function substituteTemplate(
  template: string,
  variables: {
    protagonist?: string
    genre?: string
    antagonist?: string
  }
): string {
  if (!template) return ''

  let result = template

  if (variables.protagonist) {
    result = result.replace(/\{protagonist\}/gi, () => variables.protagonist!)
  }
  if (variables.genre) {
    result = result.replace(/\{genre\}/gi, () => variables.genre!)
  }
  if (variables.antagonist) {
    result = result.replace(/\{antagonist\}/gi, () => variables.antagonist!)
    result = result.replace(/\{antagonizingForce\}/gi, () => variables.antagonist!)
  }

  return result
}
