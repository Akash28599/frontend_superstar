import { useRef, useState } from "react";
import "./ScholarshipForm.css";
import { intArrayBuilder } from "../../Utils/Array";
import KelloggIcon from "../KelloggIcon/KelloggIcon";

const ScholarshipForm = ({ data,siteSettings }) => {
    const fileRef = useRef(null);
    const [wordCount, setWordCount] = useState(100)
    const [showTooltip, setShowTooltip] = useState(false)

    const [fileName, setFileName] = useState("");
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const handleWordCount = (e) => {
        const text = e.target.value
        const words = text.trim() === "" ? [] : text.trim().split(/\s+/)

        if (words.length <= 100) {
            setWordCount(100 - words.length)
        } else {
            e.target.value = words.slice(0, 100).join(" ")
            setWordCount(0)
        }
    }


    return (
        <div className="scholarship-wrapper" style={{ position: 'relative', overflow: 'visible' }}>
            {/* Monkey outside section so it's not clipped */}
            <div className="hang-monkey"><img src={data.hangingMonkey.url} alt='' /></div>
            
            <section className="scholarship">
                <div className="container">
                    {/* LEFT BRAND COLUMN */}
                    <KelloggIcon data={siteSettings} />

                {/* FORM + CONTENT */}
                <div className="content">

                    {/* LEFT FORM */}
                    <div className="form">
                        <h1>Submit your <br /> entries here</h1>

                        <input type="text" placeholder="Name" />
                        <input type="text" placeholder="School" />

                        <div className="row">
                            <input type="text" placeholder="City/Location" />
                            <select  style={{paddingLeft:'8px'}}>
                                <option value="">Age</option>
                                {intArrayBuilder(5, 18).map(age => (
                                    <option key={age} value={age}>{age}</option>
                                ))}
                            </select>
                        </div>

                        <input type="text" placeholder="Contact Number" />
                        <input type="email" placeholder="Email" />
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="right">


                        <div
                            className="upload"
                            onMouseMove={(e) => {
                                setMousePos({ x: e.clientX, y: e.clientY })
                            }}
                            onMouseOver={() => setShowTooltip(true)}
                            onMouseLeave={() => setShowTooltip(false)}
                            onClick={() => {
                                if (wordCount < 100) return; 
                                setShowTooltip(false)
                                fileRef.current.click()
                            }}
                            style={{ 
                                position: "relative",
                                opacity: wordCount < 100 ? 0.5 : 1,
                                cursor: wordCount < 100 ? 'not-allowed' : 'pointer',
                                borderColor: fileName ? '#4caf50' : ''
                            }}
                        >
                            <input
                                type="file"
                                ref={fileRef}
                                hidden
                                accept="image/*"
                                disabled={wordCount < 100}
                                onChange={(e) => {
                                    const file = e.target.files[0]

                                    if (file && file.type.startsWith("image/")) {
                                        setFileName(file.name)
                                    } else {
                                        alert("Please select an image file only")
                                        e.target.value = ""
                                    }
                                }}
                            />

                            {fileName ? (
                                <div style={{ color: '#4caf50', fontWeight: 'bold', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <span style={{ fontSize: '24px', marginBottom: '8px' }}>✓</span>
                                    File uploaded successfully!
                                    <span style={{ fontSize: '12px', color: '#666', marginTop: '4px', fontWeight: 'normal' }}>{fileName}</span>
                                </div>
                            ) : (
                                "Snap and upload photos of 5 packs of your favorite Kellogg’s cereal along with your essay."
                            )}

                        </div>

                        <div className="essay">
                            <div className="counter">{wordCount} words remaining</div>
                            <textarea 
                                rows="12" 
                                onChange={(e) => handleWordCount(e)}
                                disabled={!!fileName}
                                style={{ 
                                    opacity: fileName ? 0.5 : 1,
                                    cursor: fileName ? 'not-allowed' : 'text'
                                }}
                            ></textarea>
                        </div>

                        <div class="submit-btn">
                            <button className="submit btn-hover-effect">
                                Submit
                            </button>
                            <img src={data.groupKellogs?.url} alt="group" />
                        </div>
                    </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ScholarshipForm;
