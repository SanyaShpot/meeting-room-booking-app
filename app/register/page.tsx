import { RegisterForm } from '@/components/auth/RegisterForm';
import { Calendar } from 'lucide-react';

export default function RegisterPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/25 mb-4">
                        <Calendar className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Create an account</h1>
                    <p className="text-gray-400 mt-1">Start booking meeting rooms today</p>
                </div>

                <div className="glass rounded-2xl p-8">
                    <RegisterForm />
                </div>
            </div>
        </div>
    );
}
