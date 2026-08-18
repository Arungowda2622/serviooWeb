import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaMotorcycle,
  FaBoxOpen,
  FaTools,
  FaShoppingCart,
  FaUtensils,
  FaHardHat,
  FaHome,
  FaBuilding,
  FaMapMarkerAlt,
} from "react-icons/fa";

const OuerServicesHome = () => {
  const navigate = useNavigate();

  const services = [
{
    id: 1,
    serviceName: "Man Power",
    title: "ManPower",
    subtitle: "Find workers & helpers",
    icon: FaHardHat,
    colors: ["#F7971E", "#FFD200"],
  },
  {
    id: 2,
    serviceName: "Home Rent",
    title: "HomeRent",
    subtitle: "Find your perfect home",
    icon: FaHome,
    colors: ["#2193B0", "#6DD5ED"],
  },
  {
    id: 3,
    serviceName: "Services",
    title: "Services",
    subtitle: "Find trusted services",
    icon: FaTools,
    colors: ["#7F00FF", "#E100FF"],
  },
  {
    id: 4,
    serviceName: "Construction Materials",
    title: "ConstructionMaterials",
    subtitle: "Building materials nearby",
    icon: FaBuilding,
    colors: ["#834D9B", "#D04ED6"],
  },
  {
    id: 5,
    serviceName: "Nearby Properties",
    title: "NearbyProperties",
    subtitle: "Explore properties near you",
    icon: FaMapMarkerAlt,
    colors: ["#11998E", "#38EF7D"],
    fullWidth: true,
  },
];

  const handleSelectedService = (item) => {
  console.log("Selected Service:", item);

  navigate(`/${item.title}`, {
    state: {
      data: {
        id: item.id,
        serviceName: item.serviceName,
        title: item.title,
        subtitle: item.subtitle,
        colors: item.colors,
      },
    },
  });
};

  return (
    <div style={styles.safeArea}>
      {/* Background Decorations */}
      <div style={styles.bgCircleOne} />
      <div style={styles.bgCircleTwo} />
      <div style={styles.bgCircleThree} />

      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <span style={styles.smallLabel}>EXPLORE</span>

          <h1 style={styles.sectionLabel}>
            Our <span style={styles.highlight}>Services</span>
          </h1>

          <p style={styles.description}>
            Everything you need, all in one place
          </p>
        </div>

        {/* Services */}
        <div style={styles.listContent}>
          {services.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.id}
                style={{
                  ...styles.serviceItem,
                  ...(item.fullWidth ? styles.fullWidthItem : {}),
                }}
              >
                <div
                  style={{
                    ...styles.card,
                    background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
                    ...(item.fullWidth ? styles.fullWidthCard : {}),
                  }}
                  onClick={() => handleSelectedService(item)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-7px)";
                    e.currentTarget.style.boxShadow =
                      "0 18px 35px rgba(0,0,0,0.18)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 20px rgba(0,0,0,0.14)";
                  }}
                >
                  {/* Gradient Shine */}
                  <div style={styles.gradientGlow} />

                  {/* Card Content */}
                  <div
                    style={{
                      ...styles.cardContent,
                      ...(item.fullWidth
                        ? styles.fullWidthContent
                        : {}),
                    }}
                  >
                    {/* Icon */}
                    <div style={styles.iconWrapper}>
                      <Icon size={34} color={item.colors[0]} />
                    </div>

                    {/* Text */}
                    <div
                      style={{
                        ...styles.textBlock,
                        ...(item.fullWidth
                          ? styles.fullWidthText
                          : {}),
                      }}
                    >
                      <p style={styles.subtitle}>{item.subtitle}</p>

                      <h3 style={styles.title}>
                        {item.serviceName}
                      </h3>

                      <span style={styles.exploreText}>
                        Explore →
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

export default OuerServicesHome;

/* ================= STYLES ================= */

const styles = {
  safeArea: {
    minHeight: "100vh",
    width: "100%",
    position: "relative",
    overflow: "hidden",
    background:
      "linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 50%, #F8FAFC 100%)",
    padding: "50px 20px 70px",
    boxSizing: "border-box",
  },

  /* Background Circles */

  bgCircleOne: {
    position: "absolute",
    top: -150,
    left: -120,
    width: 350,
    height: 350,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(0,198,255,0.16), transparent 70%)",
    pointerEvents: "none",
  },

  bgCircleTwo: {
    position: "absolute",
    bottom: -180,
    right: -120,
    width: 400,
    height: 400,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(127,0,255,0.13), transparent 70%)",
    pointerEvents: "none",
  },

  bgCircleThree: {
    position: "absolute",
    top: "40%",
    left: "45%",
    width: 250,
    height: 250,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(255,200,55,0.08), transparent 70%)",
    pointerEvents: "none",
  },

  /* Main Container */

  container: {
    width: "100%",
    maxWidth: 1000,
    margin: "0 auto",
    position: "relative",
    zIndex: 2,
  },

  /* Header */

  header: {
    textAlign: "center",
    marginBottom: 35,
  },

  smallLabel: {
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: 3,
    color: "#64748B",
  },

  sectionLabel: {
    margin: "8px 0 5px",
    fontSize: 38,
    fontWeight: 900,
    letterSpacing: -1,
    color: "#111827",
  },

  highlight: {
    background:
      "linear-gradient(90deg, #0072FF, #7F00FF)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  description: {
    margin: 0,
    fontSize: 15,
    color: "#64748B",
    fontWeight: 500,
  },

  /* Services Grid */

  listContent: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(280px, 1fr))",
    gap: 20,
    width: "100%",
  },

  serviceItem: {
    width: "100%",
  },

  fullWidthItem: {
    gridColumn: "1 / -1",
  },

  /* Card */

  card: {
    height: 185,
    borderRadius: 26,
    padding: 24,
    cursor: "pointer",
    position: "relative",
    overflow: "hidden",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    transition:
      "transform 0.25s ease, box-shadow 0.25s ease",
    boxShadow: "0 8px 20px rgba(0,0,0,0.14)",
  },

  fullWidthCard: {
    height: 155,
  },

  /* Glow */

  gradientGlow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: "50%",
    top: -90,
    right: -60,
    background: "rgba(255,255,255,0.16)",
    filter: "blur(2px)",
  },

  /* Card Content */

  cardContent: {
    position: "relative",
    zIndex: 2,
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },

  fullWidthContent: {
    flexDirection: "row",
    alignItems: "center",
    height: "auto",
  },

  /* Icon */

  iconWrapper: {
    width: 70,
    height: 70,
    borderRadius: 22,
    background: "rgba(255,255,255,0.95)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "0 8px 18px rgba(0,0,0,0.15)",
    flexShrink: 0,
  },

  /* Text */

  textBlock: {
    marginTop: 15,
  },

  fullWidthText: {
    marginTop: 0,
    marginLeft: 22,
  },

  subtitle: {
    margin: 0,
    marginBottom: 5,
    fontSize: 13,
    color: "rgba(255,255,255,0.82)",
    fontWeight: 600,
  },

  title: {
    margin: 0,
    fontSize: 24,
    color: "#FFFFFF",
    fontWeight: 900,
    letterSpacing: -0.5,
  },

  exploreText: {
    display: "inline-block",
    marginTop: 8,
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    fontWeight: 700,
  },
};