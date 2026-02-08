import { useState } from 'react';
import { COLORS, FONTS, API_CONFIG } from '../../common/config';
import MessageModal from '../Common/MessageModal';

const QuizWaitlist = ({ data }) => {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', type: 'success' });
    
    const handleWaitlistSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch(`${API_CONFIG.BASE_URL}/api/waitlists`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: {
                        name: name,
                        email: email,
                        category: 'quiz',
                        details: {}
                    }
                })
            });

            if (!res.ok) {
                const errorData = await res.json();
                console.error("Strapi Error:", errorData);
                throw new Error(errorData?.error?.message || 'Submission failed');
            }

            setModalConfig({ 
                isOpen: true, 
                title: 'You\'re on the list!', 
                message: 'Success! You have been added to the quiz waitlist.', 
                type: 'success' 
            });
            setEmail('');
            setName('');
        } catch (err) {
            console.error(err);
            setModalConfig({ isOpen: true, title: 'Error', message: err.message, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
    };

    return (
        <>
            <MessageModal 
                isOpen={modalConfig.isOpen}
                onClose={handleCloseModal}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
            />
            <section className="my-16 md:my-[120px] p-8 md:p-[60px] bg-[#fff7d6ff] rounded-3xl md:rounded-[40px] text-center">
                <div className="max-w-full md:max-w-[800px] mx-auto flex flex-col items-center gap-6 md:gap-[30px]">
                    <div className="text-center">
                        <h2 className="text-2xl sm:text-3xl md:text-[32px] font-extrabold text-[#333] mb-2 md:mb-[10px]">{data.third_component.wishlist_section.title}</h2>
                        <p className="text-sm sm:text-base md:text-lg text-[#666] max-w-full md:max-w-[600px] mx-auto leading-[1.6]">
                            {data.third_component.wishlist_section.description}
                        </p>
                    </div>
                    <form onSubmit={handleWaitlistSubmit} className="flex flex-col gap-3 md:gap-[15px] w-full max-w-full md:max-w-[500px]">
                        <input
                            type="text"
                            placeholder="Your Name"
                            className="w-full p-3 md:p-4 rounded-xl md:rounded-[15px] border-2 outline-none text-sm md:text-base"
                            style={{ borderColor: COLORS.gold, fontFamily: FONTS.primary }}
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="email"
                                placeholder={data.third_component.wishlist_section.input_text}
                                className="flex-1 p-3 md:p-4 rounded-xl md:rounded-[15px] border-2 outline-none text-sm md:text-base"
                                style={{ borderColor: COLORS.gold, fontFamily: FONTS.primary }}
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="px-6 py-3 md:py-4 text-sm md:text-base rounded-xl font-bold btn-hover-effect disabled:opacity-70 disabled:cursor-wait"
                            >
                                {loading ? 'Joining...' : data.third_component.wishlist_section.button_text}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </>
    )
}
export default QuizWaitlist