'use server'
import { LoginFormSchema, FormState } from '@/lib/definitions'
import { createSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { deleteSession } from '@/lib/session'

export async function login(state: FormState, formData: FormData) {
    console.log(formData);

    const validatedFields = LoginFormSchema.safeParse({
        password: formData.get('password'),
    })

    //   If any form fields are invalid, return early
    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        }
    }

    const { password } = validatedFields.data;
    console.log('password', password);


    if (password == process.env.PASSWORD) {
    console.log('password', process.env.PASSWORD);
        await createSession();
        redirect('/');
    }

}

export async function logout() {
  await deleteSession()
  redirect('/login')
}