const mitUrl = 'https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/pages/lecture-notes/';
const vtUrl = volume => 'https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electro-Optics/Book%3A_Electromagnetics_' + volume + '_%28Ellingson%29';

export const mit = section => ({ label: 'Staelin, MIT 6.013 (2009), ' + section, url: mitUrl });
export const vt = (volume, section) => ({ label: 'Ellingson, Electromagnetics Vol. ' + volume + ', ' + section, url: vtUrl(volume) });

export const si = { label: 'BIPM, The International System of Units, §2.2 Defining constants', url: 'https://www.bipm.org/en/measurement-units/' };
export const freeSpace = { label: 'ITU-R P.525-5, Annex 1 §2, Free-space attenuation', url: 'https://www.itu.int/rec/R-REC-P.525-5-202411-I/en' };
export const diffractionSource = { label: 'ITU-R P.526-16, §§2 and 4, Fresnel zones and diffraction obstacles', url: 'https://www.itu.int/rec/r-rec-p.526/en' };
export const multipath = { label: 'ITU-R P.1407-8, Annex 1, Multipath propagation', url: 'https://www.itu.int/rec/R-REC-P.1407/en' };
export const network = { label: 'Keysight AN 5965-7707E, Smith chart and scattering parameters', url: 'https://www.keysight.com/mx/en/assets/7018-06841/application-notes/5965-7707.pdf' };
export const spectrum = { label: 'Keysight AN 5952-0292E, Spectrum Analysis Basics, frequency resolution and sensitivity', url: 'https://www.keysight.com/us/en/assets/7018-06714/application-notes/5952-0292.pdf' };
export const calibration = { label: 'Keysight 8712ES/8714ES User’s Guide, pp. 3-10–3-11 and 3-49–3-52, scattering parameters and one-port calibration', url: 'https://www.keysight.com/ci/en/assets/9018-40023/user-manuals/9018-40023.pdf' };
export const receiver = { label: 'Steer, Microwave and RF Design I, §3.4, Receiver and Transmitter Architectures', url: 'https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Microwave_and_RF_Design_I_-_Radio_Systems_%28Steer%29/03%3A_Transmitters_and_Receivers/3.04%3A_Receiver_and_Transmitter_Architectures' };
export const noise = { label: 'Steer, Microwave and RF Design IV, §4.3, Noise Characterization', url: 'https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Microwave_and_RF_Design_IV%3A_Modules_%28Steer%29/04%3A_Noise_Distortion_and_Dynamic_Range/4.03%3A_Noise_Characterization' };
