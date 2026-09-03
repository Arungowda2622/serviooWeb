import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTools,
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
    <>
      {/* Responsive CSS */}
      <style>
        {`
          * {
            box-sizing: border-box;
          }

          html,
          body,
          #root {
            width: 100%;
            min-height: 100%;
            margin: 0;
            padding: 0;
          }

          body {
            overflow-x: hidden;
          }

          .services-safe-area {
            width: 100%;
            min-height: 100vh;
            overflow-x: hidden;
          }

          .services-container {
            width: 100%;
            max-width: 1000px;
            margin: 0 auto;
          }

          .services-header {
            text-align: center;
            margin-bottom: 35px;
          }

          .services-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px;
            width: 100%;
          }

          .service-item {
            width: 100%;
            min-width: 0;
          }

          .service-card {
            width: 100%;
            min-width: 0;
          }

          .service-card-content {
            width: 100%;
            min-width: 0;
          }

          .service-title {
            overflow-wrap: break-word;
            word-break: normal;
          }

          /* =========================
             TABLET
          ========================= */

          @media (max-width: 900px) {
            .services-safe-area {
              padding: 40px 20px 60px !important;
            }

            .services-container {
              max-width: 760px;
            }

            .services-grid {
              gap: 18px;
            }

            .service-card {
              height: 180px !important;
              padding: 22px !important;
            }

            .service-icon {
              width: 68px !important;
              height: 68px !important;
            }

            .service-title {
              font-size: 23px !important;
            }
          }

          /* =========================
             MOBILE
          ========================= */

          @media (max-width: 768px) {
            .services-safe-area {
              padding: 28px 16px 50px !important;
              min-height: 100vh;
            }

            .services-container {
              width: 100%;
              max-width: 100%;
              margin: 0;
            }

            .services-header {
              margin-bottom: 26px;
              padding: 0 5px;
            }

            .services-small-label {
              font-size: 11px !important;
              letter-spacing: 2.5px !important;
            }

            .services-section-title {
              font-size: 34px !important;
              line-height: 1.15 !important;
              margin: 7px 0 6px !important;
            }

            .services-description {
              font-size: 14px !important;
              line-height: 1.4 !important;
            }

            /*
              IMPORTANT:
              Change 2 columns to 1 column
              on mobile.
            */
            .services-grid {
              grid-template-columns: minmax(0, 1fr) !important;
              gap: 18px !important;
              width: 100%;
            }

            .service-item {
              width: 100%;
              grid-column: auto !important;
            }

            .service-card {
              width: 100% !important;
              height: 185px !important;
              padding: 20px !important;
              border-radius: 24px !important;
            }

            /*
              On mobile even the Nearby Properties
              card becomes a normal vertical card.
            */
            .service-card.full-width-mobile {
              height: 185px !important;
            }

            .service-card-content {
              width: 100%;
              height: 100% !important;
              display: flex;
              flex-direction: column !important;
              justify-content: space-between !important;
              align-items: flex-start !important;
            }

            .service-card-content.full-width-mobile-content {
              flex-direction: column !important;
              align-items: flex-start !important;
              justify-content: space-between !important;
              height: 100% !important;
            }

            .service-icon {
              width: 68px !important;
              height: 68px !important;
              border-radius: 20px !important;
            }

            .service-text {
              width: 100%;
              margin-top: 10px !important;
              margin-left: 0 !important;
            }

            .service-subtitle {
              font-size: 12px !important;
              line-height: 1.3 !important;
              margin-bottom: 4px !important;
            }

            .service-title {
              font-size: 23px !important;
              line-height: 1.15 !important;
              letter-spacing: -0.4px !important;
              max-width: 100%;
            }

            .service-explore {
              font-size: 12px !important;
              margin-top: 6px !important;
            }

            .service-glow {
              width: 150px !important;
              height: 150px !important;
              top: -75px !important;
              right: -55px !important;
            }
          }

          /* =========================
             SMALL MOBILE
          ========================= */

          @media (max-width: 480px) {
            .services-safe-area {
              padding: 22px 12px 40px !important;
            }

            .services-header {
              margin-bottom: 22px;
            }

            .services-section-title {
              font-size: 30px !important;
            }

            .services-description {
              font-size: 13px !important;
            }

            .services-grid {
              gap: 15px !important;
            }

            .service-card {
              height: 175px !important;
              padding: 18px !important;
              border-radius: 22px !important;
            }

            .service-card.full-width-mobile {
              height: 175px !important;
            }

            .service-icon {
              width: 62px !important;
              height: 62px !important;
              border-radius: 18px !important;
            }

            .service-title {
              font-size: 21px !important;
            }

            .service-subtitle {
              font-size: 11px !important;
            }

            .service-explore {
              font-size: 11px !important;
            }
          }

          /* =========================
             VERY SMALL DEVICES
          ========================= */

          @media (max-width: 360px) {
            .services-section-title {
              font-size: 27px !important;
            }

            .service-card {
              height: 165px !important;
              padding: 16px !important;
            }

            .service-card.full-width-mobile {
              height: 165px !important;
            }

            .service-icon {
              width: 58px !important;
              height: 58px !important;
            }

            .service-title {
              font-size: 19px !important;
            }
          }
        `}
      </style>

      <div className="services-safe-area" style={styles.safeArea}>
        {/* Background Decorations */}
        <div style={styles.bgCircleOne} />
        <div style={styles.bgCircleTwo} />
        <div style={styles.bgCircleThree} />

        <div className="services-container" style={styles.container}>
          {/* Header */}
          <div className="services-header" style={styles.header}>
            <span
              className="services-small-label"
              style={styles.smallLabel}
            >
              EXPLORE
            </span>

            <h1
              className="services-section-title"
              style={styles.sectionLabel}
            >
              Our <span style={styles.highlight}>Services</span>
            </h1>

            <p
              className="services-description"
              style={styles.description}
            >
              Everything you need, all in one place
            </p>
          </div>

          {/* Services */}
          <div className="services-grid" style={styles.listContent}>
            {services.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  className="service-item"
                  style={{
                    ...styles.serviceItem,
                    ...(item.fullWidth ? styles.fullWidthItem : {}),
                  }}
                >
                  <div
                    className={`service-card ${
                      item.fullWidth ? "full-width-mobile" : ""
                    }`}
                    style={{
                      ...styles.card,
                      background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
                      ...(item.fullWidth ? styles.fullWidthCard : {}),
                    }}
                    onClick={() => handleSelectedService(item)}
                    onMouseEnter={(e) => {
                      // Don't apply hover movement on mobile
                      if (window.innerWidth > 768) {
                        e.currentTarget.style.transform =
                          "translateY(-7px)";
                        e.currentTarget.style.boxShadow =
                          "0 18px 35px rgba(0,0,0,0.18)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 8px 20px rgba(0,0,0,0.14)";
                    }}
                  >
                    {/* Gradient Shine */}
                    <div
                      className="service-glow"
                      style={styles.gradientGlow}
                    />

                    {/* Card Content */}
                    <div
                      className={`service-card-content ${
                        item.fullWidth
                          ? "full-width-mobile-content"
                          : ""
                      }`}
                      style={{
                        ...styles.cardContent,
                        ...(item.fullWidth
                          ? styles.fullWidthContent
                          : {}),
                      }}
                    >
                      {/* Icon */}
                      <div
                        className="service-icon"
                        style={styles.iconWrapper}
                      >
                        <Icon
                          size={34}
                          color={item.colors[0]}
                        />
                      </div>

                      {/* Text */}
                      <div
                        className="service-text"
                        style={{
                          ...styles.textBlock,
                          ...(item.fullWidth
                            ? styles.fullWidthText
                            : {}),
                        }}
                      >
                        <p
                          className="service-subtitle"
                          style={styles.subtitle}
                        >
                          {item.subtitle}
                        </p>

                        <h3
                          className="service-title"
                          style={styles.title}
                        >
                          {item.serviceName}
                        </h3>

                        <span
                          className="service-explore"
                          style={styles.exploreText}
                        >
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
    </>
  );
};

export default OuerServicesHome;

/* ================= STYLES ================= */

const styles = {
  safeArea: {
    minHeight: "100vh",
    width: "100%",
    position: "relative",
    overflowX: "hidden",
    overflowY: "auto",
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
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 20,
    width: "100%",
  },

  serviceItem: {
    width: "100%",
    minWidth: 0,
  },

  fullWidthItem: {
    gridColumn: "1 / -1",
  },

  /* Card */

  card: {
    width: "100%",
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
    pointerEvents: "none",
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
    minWidth: 0,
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
    minWidth: 0,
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