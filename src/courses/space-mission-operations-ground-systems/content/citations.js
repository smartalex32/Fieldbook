import { source } from './lesson.js';

const ecssUrl = 'https://ecss.nl/standard/ecss-e-st-70c-ground-systems-and-operations/';
export const ecss = section => source(`ECSS-E-ST-70C Ground systems and operations (2008), ${section}`, ecssUrl);
export const pus = section => source(`ECSS-E-ST-70-41C Telemetry and telecommand packet utilization (2016), ${section}`, 'https://ecss.nl/standard/ecss-e-st-70-41c-space-engineering-telemetry-and-telecommand-packet-utilization-15-april-2016/');
export const soa = section => source(`NASA State-of-the-Art of Small Spacecraft Technology 2022, Ch. 11 Ground Data Systems & Mission Operations, ${section}`, 'https://www.nasa.gov/wp-content/uploads/2023/05/11.-soa-ground-data-systems-2022.pdf');
export const seHandbook = section => source(`NASA Systems Engineering Handbook, SP-2016-6105 Rev 2, ${section}`, 'https://www.nasa.gov/wp-content/uploads/2018/09/nasa_systems_engineering_handbook_0.pdf');
export const ccsdsOverview = section => source(`CCSDS 130.0-G-4 Overview of Space Communications Protocols (2023), ${section}`, 'https://ccsds.org/Pubs/130x0g4e1.pdf');
export const spacePacket = section => source(`CCSDS 133.0-B-2 Space Packet Protocol (2020), ${section}`, 'https://ccsds.org/Pubs/133x0b2e2.pdf');
export const tmFrame = section => source(`CCSDS 132.0-B-3 TM Space Data Link Protocol (2021), ${section}`, 'https://ccsds.org/Pubs/132x0b3.pdf');
export const timeCodes = section => source(`CCSDS 301.0-B-4 Time Code Formats (2010), ${section}`, 'https://ccsds.org/Pubs/301x0b4e1.pdf');
export const bulletinC = source('IERS Bulletin C 72 (6 July 2026), UTC − TAI', 'https://datacenter.iers.org/data/html/bulletinc-072.html');
export const dataLevels = source('NASA Earthdata, ESDS-RFC-050 EOSDIS Processing Levels (2024), §3 Table 1', 'https://www.earthdata.nasa.gov/s3fs-public/2024-02/ESDS-RFC-050-EOSDIS-Processing%20Levels-v1.pdf?VersionId=y0N.3aEJ81fB0pPJe6dnfXEgta0xuqQk#page=2');
export const iadc = section => source(`IADC Space Debris Mitigation Guidelines, IADC-02-01 Rev. 4 (2025), ${section}`, 'https://www.unoosa.org/res/oosadoc/data/documents/2025/aac_105c_12025crp/aac_105c_12025crp_9_0_html/AC105_C1_2025_CRP09E.pdf#page=16');
export const openMct = source('NASA Open MCT, open-source mission control software', 'https://nasa.github.io/openmct/');
export const navigation = source('NASA Basics of Space Flight, Ch. 13 Navigation, Navigation Data Acquisition', 'https://science.nasa.gov/learn/basics-of-space-flight/chapter13-1/');
export const worldGeodeticSystem = source('National Geospatial-Intelligence Agency, World Geodetic System 1984, Defining Parameters', 'https://earth-info.nga.mil/?action=wgs84&dir=wgs84');
